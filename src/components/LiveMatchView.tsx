import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { GroupFixture, MatchRecord, SPAIN_TEAM } from '../data/tournamentData';
import { soundEngine } from '../engine/sound';
import {
  ActivePiece,
  BLOCK_SIZE,
  BOARD_HEIGHT,
  BOARD_WIDTH,
  COLS,
  FloatingCallout,
  HudSnapshot,
  PIECES,
  Particle,
  PieceType,
  ROWS,
  cloneMatrix,
  collides,
  configureHiDpiCanvas,
  createEmptyBoard,
  drawBoardFrame,
  drawMiniPreviewPiece,
  generateShuffledBag,
  getDropIntervalMs,
  getWallKicks,
  rotateMatrix,
} from '../engine/tetrisEngine';
import { NationFlag } from './NationFlag';

interface LiveMatchViewProps {
  mode?: 'tournament' | 'infinite';
  fixture?: GroupFixture;
  personalBest: number;
  onMatchFinish?: (won: boolean, record: MatchRecord) => void;
  onInfiniteFinish?: (score: number, lines: number, level: number) => void;
  onExitToHub: () => void;
}

interface EngineMutableState {
  board: (PieceType | null)[][];
  bag: PieceType[];
  queue: PieceType[];
  current: ActivePiece | null;
  holdType: PieceType | null;
  canHold: boolean;
  score: number;
  targetScore: number;
  baseLevel: number;
  level: number;
  lines: number;
  tetrises: number;
  combo: number;
  maxCombo: number;
  backToBack: boolean;
  espGoals: number;
  oppGoals: number;
  commentary: string;
  paused: boolean;
  matchStatus: 'playing' | 'won' | 'lost';
  dropTimer: number;
  lockTimer: number;
  lockMoves: number;
  clearingRows: number[];
  clearAnimTimer: number;
  particles: Particle[];
  callouts: FloatingCallout[];
  elapsedMs: number;
}

const HOLD_W = 104;
const HOLD_H = 56;
const NEXT_W = 104;
const NEXT_H = 166;
const MOBILE_HOLD_W = 76;
const MOBILE_HOLD_H = 44;
const MOBILE_NEXT_W = 76;
const MOBILE_NEXT_H = 124;

export const LiveMatchView: React.FC<LiveMatchViewProps> = ({
  mode = 'tournament',
  fixture,
  personalBest,
  onMatchFinish,
  onInfiniteFinish,
  onExitToHub,
}) => {
  const isInfinite = mode === 'infinite' || !fixture;
  const stageSlotRef = useRef<HTMLDivElement | null>(null);
  const boardCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const holdCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const nextCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mobileHoldCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mobileNextCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const finishTimeoutRef = useRef<number | null>(null);
  const onMatchFinishRef = useRef(onMatchFinish);
  onMatchFinishRef.current = onMatchFinish;
  const onInfiniteFinishRef = useRef(onInfiniteFinish);
  onInfiniteFinishRef.current = onInfiniteFinish;

  const stateRef = useRef<EngineMutableState | null>(null);
  const [infiniteNewBest, setInfiniteNewBest] = useState(false);

  // Dynamically fitted 1:2 board size so the entire game always fits inside Windows & phone viewports
  const [boardSize, setBoardSize] = useState<{ w: number; h: number }>({ w: 250, h: 500 });

  const [hud, setHud] = useState<HudSnapshot>({
    score: 0,
    targetScore: isInfinite ? 0 : fixture.targetScore,
    level: isInfinite ? 1 : fixture.startLevel,
    lines: 0,
    tetrises: 0,
    combo: 0,
    maxCombo: 0,
    espGoals: 0,
    oppGoals: 0,
    matchMinute: 1,
    commentary: isInfinite
      ? 'Classic Infinite Mode! Speed rises every 10 lines cleared.'
      : `${fixture.roundLabel} at ${fixture.venue}. Reach ${fixture.targetScore.toLocaleString()} pts to beat ${fixture.opponent.name}.`,
    paused: false,
    matchStatus: 'playing',
  });

  const syncHud = useCallback(() => {
    const s = stateRef.current;
    if (!s) return;
    const progressMinute =
      !isInfinite && s.targetScore > 0
        ? Math.min(89, Math.max(1, Math.round((s.score / s.targetScore) * 90)))
        : 1;
    const timeMinute = Math.min(89, Math.max(1, Math.floor(s.elapsedMs / 1500) + 1));
    const matchMinute = s.matchStatus === 'playing' ? Math.max(progressMinute, timeMinute) : 90;

    setHud({
      score: s.score,
      targetScore: s.targetScore,
      level: s.level,
      lines: s.lines,
      tetrises: s.tetrises,
      combo: Math.max(0, s.combo),
      maxCombo: s.maxCombo,
      espGoals: s.espGoals,
      oppGoals: s.oppGoals,
      matchMinute,
      commentary: s.commentary,
      paused: s.paused,
      matchStatus: s.matchStatus,
    });
  }, []);

  const drawPreviews = useCallback(() => {
    const s = stateRef.current;
    if (!s) return;

    // Desktop Hold
    if (holdCanvasRef.current) {
      const hCtx = configureHiDpiCanvas(holdCanvasRef.current, HOLD_W, HOLD_H);
      if (hCtx) {
        hCtx.clearRect(0, 0, HOLD_W, HOLD_H);
        if (s.holdType) {
          drawMiniPreviewPiece(hCtx, s.holdType, HOLD_W, 4, 48, 17, s.canHold ? 1 : 0.42);
        }
      }
    }

    // Desktop Next 3
    if (nextCanvasRef.current) {
      const nCtx = configureHiDpiCanvas(nextCanvasRef.current, NEXT_W, NEXT_H);
      if (nCtx) {
        nCtx.clearRect(0, 0, NEXT_W, NEXT_H);
        for (let i = 0; i < 3; i++) {
          const pieceType = s.queue[i];
          if (pieceType) {
            drawMiniPreviewPiece(nCtx, pieceType, NEXT_W, 4 + i * 54, 48, 16, 1);
          }
        }
      }
    }

    // Mobile Hold
    if (mobileHoldCanvasRef.current) {
      const mhCtx = configureHiDpiCanvas(mobileHoldCanvasRef.current, MOBILE_HOLD_W, MOBILE_HOLD_H);
      if (mhCtx) {
        mhCtx.clearRect(0, 0, MOBILE_HOLD_W, MOBILE_HOLD_H);
        if (s.holdType) {
          drawMiniPreviewPiece(mhCtx, s.holdType, MOBILE_HOLD_W, 2, 40, 14, s.canHold ? 1 : 0.42);
        }
      }
    }

    // Mobile Next 3
    if (mobileNextCanvasRef.current) {
      const mnCtx = configureHiDpiCanvas(mobileNextCanvasRef.current, MOBILE_NEXT_W, MOBILE_NEXT_H);
      if (mnCtx) {
        mnCtx.clearRect(0, 0, MOBILE_NEXT_W, MOBILE_NEXT_H);
        for (let i = 0; i < 3; i++) {
          const pieceType = s.queue[i];
          if (pieceType) {
            drawMiniPreviewPiece(mnCtx, pieceType, MOBILE_NEXT_W, 2 + i * 40, 38, 13, 1);
          }
        }
      }
    }
  }, []);

  // Measure the available arena space and compute the exact crisp 1:2 board dimensions
  useEffect(() => {
    const slot = stageSlotRef.current;
    if (!slot) return;

    const recalc = () => {
      const rect = slot.getBoundingClientRect();
      const availH = Math.max(240, rect.height - 14);
      const availW = Math.max(140, rect.width - 14);
      // Cap at a comfortable classic standard height (540px on large desktop monitors)
      const maxH = Math.min(availH, 540);
      const widthFromHeight = maxH / 2;
      const fittedW = Math.max(130, Math.floor(Math.min(widthFromHeight, availW)));
      const fittedH = fittedW * 2;
      setBoardSize((prev) => (prev.w === fittedW && prev.h === fittedH ? prev : { w: fittedW, h: fittedH }));
      drawPreviews();
    };

    recalc();
    const ro = new ResizeObserver(recalc);
    ro.observe(slot);
    window.addEventListener('resize', recalc);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', recalc);
    };
  }, [drawPreviews]);

  const popFromBag = useCallback((s: EngineMutableState): PieceType => {
    if (s.bag.length < 4) {
      s.bag.push(...generateShuffledBag());
    }
    return s.bag.shift() as PieceType;
  }, []);

  const addCallout = useCallback((s: EngineMutableState, text: string, color: string, size = 24) => {
    s.callouts.push({
      text,
      color,
      size,
      x: BOARD_WIDTH / 2,
      y: BOARD_HEIGHT * 0.44,
      life: 1.05,
    });
  }, []);

  const triggerDefeat = useCallback(
    (s: EngineMutableState) => {
      if (s.matchStatus !== 'playing') return;
      s.matchStatus = 'lost';
      soundEngine.gameover();

      if (isInfinite || !fixture) {
        s.commentary = `Game Over! Final Score: ${s.score.toLocaleString()} pts · Level ${s.level}.`;
        addCallout(s, 'GAME OVER', '#f87171', 28);
        setInfiniteNewBest(s.score > 0 && s.score > personalBest);
        syncHud();
        onInfiniteFinishRef.current?.(s.score, s.lines, s.level);
        return;
      }

      s.oppGoals = Math.max(s.espGoals + 1, 2);
      s.commentary = `Full time. ${fixture.opponent.name} catches Spain on the break.`;
      addCallout(s, 'FULL TIME', '#f87171', 28);
      syncHud();

      const record: MatchRecord = {
        matchday: fixture.matchday,
        stage: fixture.stage,
        roundCode: fixture.roundCode,
        roundLabel: fixture.roundLabel,
        opponent: fixture.opponent,
        espGoals: s.espGoals,
        oppGoals: s.oppGoals,
        score: s.score,
        targetScore: fixture.targetScore,
        lines: s.lines,
        tetrises: s.tetrises,
        maxCombo: s.maxCombo,
      };

      finishTimeoutRef.current = window.setTimeout(() => {
        onMatchFinishRef.current?.(false, record);
      }, 950);
    },
    [addCallout, fixture, isInfinite, personalBest, syncHud]
  );

  const triggerVictory = useCallback(
    (s: EngineMutableState) => {
      if (s.matchStatus !== 'playing' || isInfinite || !fixture) return;
      s.matchStatus = 'won';
      s.espGoals = Math.max(3, s.espGoals, s.tetrises > 0 ? 4 : 3);
      const isFinal = fixture.roundCode === 'FINAL';
      const isKnockout = fixture.stage === 'knockout';
      s.commentary = isFinal
        ? `CAMPEONES! Spain beats ${fixture.opponent.name} ${s.espGoals} - 0 to win the World Championship!`
        : isKnockout
        ? `Full time! Spain eliminates ${fixture.opponent.name} ${s.espGoals} - 0 in the ${fixture.roundLabel}!`
        : `Full time! Spain beats ${fixture.opponent.name} ${s.espGoals} - 0 for all 3 Group H points!`;
      soundEngine.whistle('fulltime');
      soundEngine.goal();
      addCallout(
        s,
        isFinal ? 'WORLD CHAMPIONS!' : isKnockout ? 'SPAIN ADVANCES!' : 'FULL TIME — VICTORY',
        isFinal ? '#facc15' : '#4ade80',
        26
      );

      const confettiColors = ['#C60B1E', '#FFC400', '#22c55e', '#ffffff'];
      for (let i = 0; i < 64; i++) {
        s.particles.push({
          x: BOARD_WIDTH / 2,
          y: BOARD_HEIGHT / 2,
          vx: (Math.random() - 0.5) * 440,
          vy: (Math.random() - 0.65) * 440,
          life: 1.2 + Math.random() * 0.5,
          maxLife: 1.7,
          size: 4 + Math.random() * 4,
          color: confettiColors[i % confettiColors.length],
        });
      }

      syncHud();

      const record: MatchRecord = {
        matchday: fixture.matchday,
        stage: fixture.stage,
        roundCode: fixture.roundCode,
        roundLabel: fixture.roundLabel,
        opponent: fixture.opponent,
        espGoals: s.espGoals,
        oppGoals: 0,
        score: s.score,
        targetScore: fixture.targetScore,
        lines: s.lines,
        tetrises: s.tetrises,
        maxCombo: s.maxCombo,
      };

      finishTimeoutRef.current = window.setTimeout(() => {
        onMatchFinishRef.current?.(true, record);
      }, 1350);
    },
    [addCallout, fixture, isInfinite, syncHud]
  );

  const spawnPiece = useCallback(
    (s: EngineMutableState, forcedType: PieceType | null = null) => {
      while (s.queue.length < 4) s.queue.push(popFromBag(s));
      const type = forcedType ?? (s.queue.shift() as PieceType);
      while (s.queue.length < 4) s.queue.push(popFromBag(s));

      const mat = cloneMatrix(PIECES[type].matrix);
      const startX = Math.floor((COLS - mat[0].length) / 2);
      const startY = type === 'I' ? -1 : 0;

      s.current = { type, matrix: mat, x: startX, y: startY };
      s.lockTimer = 0;
      s.lockMoves = 0;
      drawPreviews();

      if (collides(s.board, mat, startX, startY)) {
        triggerDefeat(s);
      }
    },
    [drawPreviews, popFromBag, triggerDefeat]
  );

  const addScore = useCallback(
    (s: EngineMutableState, pts: number, allowMilestoneCommentary = true) => {
      if (s.matchStatus !== 'playing') return;
      s.score += pts;

      if (isInfinite || !fixture) {
        syncHud();
        return;
      }

      const ratio = s.score / s.targetScore;
      let nextGoals = s.espGoals;
      if (ratio >= 1) nextGoals = Math.max(3, s.espGoals, s.tetrises > 0 ? 4 : 3);
      else if (ratio >= 0.8) nextGoals = Math.max(nextGoals, 3);
      else if (ratio >= 0.5) nextGoals = Math.max(nextGoals, 2);
      else if (ratio >= 0.25) nextGoals = Math.max(nextGoals, 1);

      if (nextGoals > s.espGoals && ratio < 1) {
        s.espGoals = nextGoals;
        soundEngine.goal();
        s.commentary = `Goal Spain! ESP ${s.espGoals} - 0 ${fixture.opponent.code} as the stadium erupts!`;
        addCallout(s, 'GOAL SPAIN!', '#facc15', 28);
      } else if (allowMilestoneCommentary && ratio >= 0.85 && ratio < 1) {
        const remaining = s.targetScore - s.score;
        s.commentary = `Closing minutes: only ${remaining.toLocaleString()} pts left to lock in the win.`;
      }

      if (s.score >= s.targetScore) {
        s.espGoals = nextGoals;
        triggerVictory(s);
      } else {
        syncHud();
      }
    },
    [addCallout, fixture, isInfinite, syncHud, triggerVictory]
  );

  const lockPiece = useCallback(
    (s: EngineMutableState) => {
      if (!s.current) return;
      const { matrix, x, y, type } = s.current;
      for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
          if (!matrix[r][c]) continue;
          const by = y + r;
          const bx = x + c;
          if (by < 0) {
            triggerDefeat(s);
            return;
          }
          s.board[by][bx] = type;
        }
      }

      s.canHold = true;
      s.current = null;
      drawPreviews();

      const fullRows: number[] = [];
      for (let r = 0; r < ROWS; r++) {
        if (s.board[r].every((cell) => cell !== null)) {
          fullRows.push(r);
        }
      }

      if (fullRows.length > 0) {
        s.clearingRows = fullRows;
        s.clearAnimTimer = 200;
        fullRows.forEach((rowIdx) => {
          for (let i = 0; i < 18; i++) {
            s.particles.push({
              x: Math.random() * BOARD_WIDTH,
              y: rowIdx * BLOCK_SIZE + BLOCK_SIZE / 2,
              vx: (Math.random() - 0.5) * 260,
              vy: (Math.random() - 0.7) * 220,
              life: 0.65 + Math.random() * 0.35,
              maxLife: 1,
              size: 3 + Math.random() * 4,
              color: Math.random() > 0.4 ? '#facc15' : '#4ade80',
            });
          }
        });
        soundEngine.clear(fullRows.length);
      } else {
        s.combo = -1;
        if (s.matchStatus === 'playing') {
          spawnPiece(s);
        }
      }
    },
    [drawPreviews, spawnPiece, triggerDefeat]
  );

  const finishLineClear = useCallback(
    (s: EngineMutableState) => {
      const count = s.clearingRows.length;
      const remaining = s.board.filter((_, idx) => !s.clearingRows.includes(idx));
      while (remaining.length < ROWS) {
        remaining.unshift(Array<PieceType | null>(COLS).fill(null));
      }
      s.board = remaining;
      s.clearingRows = [];

      s.lines += count;
      s.combo += 1;
      if (s.combo > s.maxCombo) s.maxCombo = s.combo;

      const basePoints = [0, 100, 300, 500, 800][count] ?? 800;
      const isB2B = count === 4 && s.backToBack;
      const lineScore = Math.round(basePoints * s.level * (isB2B ? 1.5 : 1));
      const comboBonus = s.combo > 0 ? 50 * s.combo * s.level : 0;
      const gained = lineScore + comboBonus;

      if (count === 4) {
        s.tetrises += 1;
        s.backToBack = true;
        addCallout(s, isB2B ? 'BACK-TO-BACK GOLAZO!' : 'GOLAZO! TETRIS', '#facc15', 26);
        s.commentary = isB2B
          ? `Back-to-back Golazo by Spain! +${gained.toLocaleString()} pts!`
          : `Golazo! Four-line Tetris strike by La Roja (+${gained.toLocaleString()} pts)!`;
      } else {
        s.backToBack = false;
        if (count === 3) {
          addCallout(s, 'TRIPLE STRIKE', '#4ade80', 22);
          s.commentary = `Clinical triple line clear by Spain (+${gained.toLocaleString()} pts).`;
        } else if (count === 2) {
          addCallout(s, 'DOUBLE CLEAR', '#38bdf8', 20);
          s.commentary = `Sharp build-up play! Double clear (+${gained.toLocaleString()} pts).`;
        } else {
          addCallout(s, `+${gained}`, '#e2e8f0', 18);
          if (s.combo >= 2) {
            s.commentary = `Combo x${s.combo + 1}! Spain dominating possession on the pitch.`;
          }
        }
      }

      const linesPerLevel = isInfinite ? 10 : 8;
      const nextLevel = s.baseLevel + Math.floor(s.lines / linesPerLevel);
      if (nextLevel > s.level) {
        s.level = nextLevel;
        if (isInfinite) {
          soundEngine.goal();
          addCallout(s, `LEVEL ${s.level}!`, '#38bdf8', 24);
          s.commentary = `Level ${s.level} reached! Falling speed increased!`;
        }
      }
      addScore(s, gained, true);

      if (s.matchStatus === 'playing') {
        spawnPiece(s);
      }
    },
    [addCallout, addScore, isInfinite, spawnPiece]
  );

  // Player actions
  const movePiece = useCallback(
    (dx: number, dy: number, isSoftDrop = false): boolean => {
      const s = stateRef.current;
      if (!s || s.paused || s.matchStatus !== 'playing' || !s.current || s.clearingRows.length > 0) {
        return false;
      }
      if (!collides(s.board, s.current.matrix, s.current.x + dx, s.current.y + dy)) {
        s.current.x += dx;
        s.current.y += dy;
        if (dx !== 0) {
          soundEngine.move();
          if (collides(s.board, s.current.matrix, s.current.x, s.current.y + 1) && s.lockMoves < 12) {
            s.lockTimer = 0;
            s.lockMoves += 1;
          }
        }
        if (isSoftDrop && dy > 0) {
          s.dropTimer = 0;
          addScore(s, 1, false);
        }
        return true;
      }
      return false;
    },
    [addScore]
  );

  const rotatePiece = useCallback((dir: 1 | -1) => {
    const s = stateRef.current;
    if (!s || s.paused || s.matchStatus !== 'playing' || !s.current || s.clearingRows.length > 0) {
      return;
    }
    if (s.current.type === 'O') return;

    const rotated = rotateMatrix(s.current.matrix, dir);
    const kicks = getWallKicks(s.current.type);
    for (const [kx, ky] of kicks) {
      if (!collides(s.board, rotated, s.current.x + kx, s.current.y + ky)) {
        s.current.matrix = rotated;
        s.current.x += kx;
        s.current.y += ky;
        soundEngine.rotate();
        if (collides(s.board, s.current.matrix, s.current.x, s.current.y + 1) && s.lockMoves < 12) {
          s.lockTimer = 0;
          s.lockMoves += 1;
        }
        return;
      }
    }
  }, []);

  const hardDrop = useCallback(() => {
    const s = stateRef.current;
    if (!s || s.paused || s.matchStatus !== 'playing' || !s.current || s.clearingRows.length > 0) {
      return;
    }
    let dist = 0;
    while (!collides(s.board, s.current.matrix, s.current.x, s.current.y + 1)) {
      s.current.y += 1;
      dist += 1;
    }
    if (dist > 0) addScore(s, dist * 2, false);
    soundEngine.drop();
    lockPiece(s);
  }, [addScore, lockPiece]);

  const holdPiece = useCallback(() => {
    const s = stateRef.current;
    if (
      !s ||
      s.paused ||
      s.matchStatus !== 'playing' ||
      !s.current ||
      !s.canHold ||
      s.clearingRows.length > 0
    ) {
      return;
    }
    soundEngine.hold();
    const prevHold = s.holdType;
    s.holdType = s.current.type;
    s.canHold = false;
    spawnPiece(s, prevHold);
    drawPreviews();
  }, [drawPreviews, spawnPiece]);

  const togglePause = useCallback(
    (forceState?: boolean) => {
      const s = stateRef.current;
      if (!s || s.matchStatus !== 'playing') return;
      s.paused = typeof forceState === 'boolean' ? forceState : !s.paused;
      syncHud();
    },
    [syncHud]
  );

  const initializeMatch = useCallback(() => {
    if (finishTimeoutRef.current !== null) {
      window.clearTimeout(finishTimeoutRef.current);
      finishTimeoutRef.current = null;
    }
    setInfiniteNewBest(false);

    const fresh: EngineMutableState = {
      board: createEmptyBoard(),
      bag: [],
      queue: [],
      current: null,
      holdType: null,
      canHold: true,
      score: 0,
      targetScore: isInfinite || !fixture ? 0 : fixture.targetScore,
      baseLevel: isInfinite || !fixture ? 1 : fixture.startLevel,
      level: isInfinite || !fixture ? 1 : fixture.startLevel,
      lines: 0,
      tetrises: 0,
      combo: -1,
      maxCombo: 0,
      backToBack: false,
      espGoals: 0,
      oppGoals: 0,
      commentary:
        isInfinite || !fixture
          ? 'Classic Infinite Mode! Clear 10 lines per level as speed grows.'
          : `${fixture.roundLabel}! Spain vs ${fixture.opponent.name}. Reach ${fixture.targetScore.toLocaleString()} pts to win.`,
      paused: false,
      matchStatus: 'playing',
      dropTimer: 0,
      lockTimer: 0,
      lockMoves: 0,
      clearingRows: [],
      clearAnimTimer: 0,
      particles: [],
      callouts: [],
      elapsedMs: 0,
    };

    stateRef.current = fresh;
    spawnPiece(fresh);
    syncHud();
    soundEngine.whistle('kickoff');
  }, [fixture, isInfinite, spawnPiece, syncHud]);

  // Main animation loop + DAS/ARR keyboard input
  useEffect(() => {
    initializeMatch();

    let rafId = 0;
    let lastTime = performance.now();
    let clockSyncAccumulator = 0;

    const heldKeys = new Set<string>();
    let horizontalDir: -1 | 0 | 1 = 0;
    let dasTimer = 0;
    let arrTimer = 0;
    let softDropTimer = 0;
    const DAS_MS = 145;
    const ARR_MS = 45;
    const SOFT_DROP_ARR_MS = 42;

    const handleKeyDown = (e: KeyboardEvent) => {
      const blocked = ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space'];
      if (blocked.includes(e.code)) {
        e.preventDefault();
      }
      if (e.repeat) return;

      if (e.code === 'KeyP' || e.code === 'Escape') {
        togglePause();
        return;
      }

      const s = stateRef.current;
      if (!s || s.paused || s.matchStatus !== 'playing') return;

      heldKeys.add(e.code);

      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          horizontalDir = -1;
          dasTimer = 0;
          arrTimer = 0;
          movePiece(-1, 0);
          break;
        case 'ArrowRight':
        case 'KeyD':
          horizontalDir = 1;
          dasTimer = 0;
          arrTimer = 0;
          movePiece(1, 0);
          break;
        case 'ArrowDown':
        case 'KeyS':
          softDropTimer = 0;
          movePiece(0, 1, true);
          break;
        case 'ArrowUp':
        case 'KeyX':
          rotatePiece(1);
          break;
        case 'KeyZ':
          rotatePiece(-1);
          break;
        case 'Space':
          hardDrop();
          break;
        case 'KeyC':
        case 'ShiftLeft':
        case 'ShiftRight':
          holdPiece();
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      heldKeys.delete(e.code);
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        if (heldKeys.has('ArrowRight') || heldKeys.has('KeyD')) {
          horizontalDir = 1;
          dasTimer = 0;
        } else {
          horizontalDir = 0;
        }
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        if (heldKeys.has('ArrowLeft') || heldKeys.has('KeyA')) {
          horizontalDir = -1;
          dasTimer = 0;
        } else {
          horizontalDir = 0;
        }
      }
    };

    const handleVisibility = () => {
      if (document.hidden && stateRef.current?.matchStatus === 'playing' && !stateRef.current.paused) {
        togglePause(true);
      }
    };

    const handleWindowBlur = () => {
      heldKeys.clear();
      horizontalDir = 0;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('visibilitychange', handleVisibility);

    const frame = (now: number) => {
      const dtMs = Math.min(100, now - lastTime);
      lastTime = now;
      const dtSec = dtMs / 1000;

      const s = stateRef.current;
      if (s) {
        for (let i = s.particles.length - 1; i >= 0; i--) {
          const p = s.particles[i];
          p.x += p.vx * dtSec;
          p.y += p.vy * dtSec;
          p.vy += 420 * dtSec;
          p.life -= dtSec;
          if (p.life <= 0) s.particles.splice(i, 1);
        }

        for (let i = s.callouts.length - 1; i >= 0; i--) {
          const ft = s.callouts[i];
          ft.y -= 34 * dtSec;
          ft.life -= dtSec;
          if (ft.life <= 0) s.callouts.splice(i, 1);
        }

        if (!s.paused && s.matchStatus === 'playing') {
          s.elapsedMs += dtMs;
          clockSyncAccumulator += dtMs;
          if (clockSyncAccumulator >= 1500) {
            clockSyncAccumulator = 0;
            syncHud();
          }

          if (horizontalDir !== 0 && s.clearingRows.length === 0) {
            dasTimer += dtMs;
            if (dasTimer >= DAS_MS) {
              arrTimer += dtMs;
              while (arrTimer >= ARR_MS) {
                arrTimer -= ARR_MS;
                movePiece(horizontalDir, 0);
              }
            }
          }

          if ((heldKeys.has('ArrowDown') || heldKeys.has('KeyS')) && s.clearingRows.length === 0) {
            softDropTimer += dtMs;
            while (softDropTimer >= SOFT_DROP_ARR_MS) {
              softDropTimer -= SOFT_DROP_ARR_MS;
              movePiece(0, 1, true);
            }
          }

          if (s.clearingRows.length > 0) {
            s.clearAnimTimer -= dtMs;
            if (s.clearAnimTimer <= 0) {
              finishLineClear(s);
            }
          } else if (s.current) {
            const grounded = collides(s.board, s.current.matrix, s.current.x, s.current.y + 1);
            if (grounded) {
              s.lockTimer += dtMs;
              if (s.lockTimer >= 480) {
                lockPiece(s);
              }
            } else {
              s.lockTimer = 0;
              s.dropTimer += dtMs;
              const interval = getDropIntervalMs(s.level);
              if (s.dropTimer >= interval) {
                s.dropTimer -= interval;
                s.current.y += 1;
              }
            }
          }
        }

        if (boardCanvasRef.current) {
          const ctx = configureHiDpiCanvas(boardCanvasRef.current, BOARD_WIDTH, BOARD_HEIGHT);
          if (ctx) {
            drawBoardFrame(
              ctx,
              s.board,
              s.current,
              s.clearingRows,
              s.clearAnimTimer,
              s.particles,
              s.callouts
            );
          }
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      if (finishTimeoutRef.current !== null) {
        window.clearTimeout(finishTimeoutRef.current);
      }
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [
    finishLineClear,
    hardDrop,
    holdPiece,
    initializeMatch,
    lockPiece,
    movePiece,
    rotatePiece,
    syncHud,
    togglePause,
  ]);

  const linesIntoLevel = hud.lines % 10;
  const progressPct = isInfinite
    ? Math.round((linesIntoLevel / 10) * 100)
    : Math.min(100, Math.round((hud.score / Math.max(1, hud.targetScore)) * 100));
  const displayBest = Math.max(personalBest, hud.score);

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden select-none">
      {/* Compact 8-Bit Broadcast Scoreboard Strip */}
      <section className="shrink-0 pixel-panel px-3 py-1.5 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          {isInfinite || !fixture ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <NationFlag team={SPAIN_TEAM} size="sm" />
              <span className="font-pixel text-[9px] sm:text-xs text-[#facc15]">
                INFINITE CLASSIC
              </span>
              <span className="px-2 py-0.5 bg-[#091124] border-2 border-[#38bdf8] font-mono text-xs text-sky-300 tabular-nums">
                LVL {hud.level}
              </span>
              <span className="hidden sm:inline text-[11px] font-mono text-slate-300 tabular-nums">
                {linesIntoLevel}/10 TO LVL {hud.level + 1}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex items-center gap-1.5">
                <NationFlag team={SPAIN_TEAM} size="sm" />
                <span className="font-pixel text-[10px] sm:text-xs text-white">ESP</span>
              </div>

              <div className="px-2 py-0.5 bg-[#091124] border-2 border-[#facc15] font-pixel text-xs sm:text-sm text-[#facc15] tabular-nums">
                {hud.espGoals}-{hud.oppGoals}
              </div>

              <div className="flex items-center gap-1.5">
                <span className="font-pixel text-[10px] sm:text-xs text-white">
                  {fixture.opponent.code}
                </span>
                <NationFlag team={fixture.opponent} size="sm" />
              </div>

              <span className="hidden sm:inline text-[11px] font-mono text-sky-300 tabular-nums ml-1">
                {fixture.roundCode} · {hud.matchMinute}&apos;
              </span>
            </div>
          )}

          <p className="hidden lg:block flex-1 text-[11px] text-slate-200 truncate px-3 text-center">
            <span className="text-emerald-400 mr-1.5">LIVE</span>
            {hud.commentary}
          </p>

          {isInfinite ? (
            <div className="flex items-center gap-2 font-mono text-xs tabular-nums shrink-0">
              <span className="text-white font-bold">{hud.score.toLocaleString()}</span>
              <span className="text-slate-500">·</span>
              <span className="text-[#facc15] font-bold">
                HI {displayBest.toLocaleString()}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 font-mono text-xs tabular-nums shrink-0">
              <span className="text-white font-bold">{hud.score.toLocaleString()}</span>
              <span className="text-slate-500">/</span>
              <span className="text-emerald-400 font-bold">
                {hud.targetScore.toLocaleString()}
              </span>
              <span className="text-[#facc15] hidden sm:inline">({progressPct}%)</span>
            </div>
          )}
        </div>

        {/* Stepped 8-Bit Progress Bar (Match Target or Level Speed-Up Bar) */}
        <div className="h-2 w-full bg-[#091124] border border-slate-600 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#C60B1E] via-[#facc15] to-[#22c55e] transition-all duration-150"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      {/* Main Viewport-Fitted Play Area */}
      <div className="flex-1 min-h-0 flex items-stretch justify-center gap-2 sm:gap-4 overflow-hidden">
        {/* Desktop Left Rail: Hold & Match Stats */}
        <aside className="hidden md:flex flex-col justify-center gap-2.5 w-[172px] lg:w-[190px] shrink-0">
          <div className="pixel-panel p-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] text-sky-300">
              <span className="font-pixel text-[9px]">HOLD</span>
              <kbd className="font-mono text-[10px] text-[#facc15]">C</kbd>
            </div>
            <div className="flex justify-center bg-[#0a2315] border-2 border-black py-1">
              <canvas
                ref={holdCanvasRef}
                style={{ width: HOLD_W, height: HOLD_H }}
                className="pixelated"
                aria-label="Held Tetromino piece"
              />
            </div>
          </div>

          <div className="pixel-panel p-3 space-y-2">
            <p className="font-pixel text-[9px] text-[#facc15]">
              {isInfinite ? 'CLASSIC STATS' : 'MATCH STATS'}
            </p>
            <div className="grid grid-cols-2 gap-y-2 gap-x-2">
              <div>
                <p className="text-[10px] text-slate-400">SCORE</p>
                <p className="font-mono text-sm font-bold text-white tabular-nums">
                  {hud.score.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">{isInfinite ? 'NEXT LVL' : 'TARGET'}</p>
                <p className="font-mono text-sm font-bold text-emerald-400 tabular-nums">
                  {isInfinite ? `${10 - linesIntoLevel} LNS` : hud.targetScore.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">LEVEL</p>
                <p className="font-mono text-sm font-bold text-[#facc15] tabular-nums">
                  {hud.level}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">LINES</p>
                <p className="font-mono text-sm font-bold text-white tabular-nums">{hud.lines}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">GOLAZOS</p>
                <p className="font-mono text-sm font-bold text-white tabular-nums">
                  {hud.tetrises}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">BEST</p>
                <p className="font-mono text-sm font-bold text-sky-300 tabular-nums">
                  {displayBest > 0 ? displayBest.toLocaleString() : '—'}
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Center Pitch Slot (Auto-measured to never exceed viewport height) */}
        <div
          ref={stageSlotRef}
          className="flex-1 md:flex-none md:w-[300px] min-h-0 flex items-center justify-center overflow-hidden"
        >
          <div className="relative p-1.5 bg-[#0a2315] border-[3px] border-[#facc15] shadow-[0_6px_0_#000000]">
            <canvas
              ref={boardCanvasRef}
              style={{ width: boardSize.w, height: boardSize.h }}
              className="block pixelated"
              aria-label="Tetris World Championship Pitch Board"
            />

            {/* 8-Bit Pause Overlay */}
            {hud.paused && hud.matchStatus === 'playing' && (
              <div className="absolute inset-1.5 bg-[#091124]/94 flex flex-col items-center justify-center p-4 text-center space-y-4 z-10 border-2 border-[#38bdf8]">
                <div className="space-y-1">
                  <p className="text-[10px] text-[#facc15]">TIMEOUT</p>
                  <h2 className="font-pixel text-sm sm:text-base text-white">PAUSED</h2>
                </div>
                <div className="flex flex-col w-full max-w-[175px] gap-2">
                  <button
                    type="button"
                    onClick={() => togglePause(false)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 pixel-btn bg-[#C60B1E] text-white font-pixel text-[10px] cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    <span>RESUME</span>
                  </button>
                  <button
                    type="button"
                    onClick={initializeMatch}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 pixel-btn bg-[#1e293b] text-slate-100 font-pixel text-[10px] cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>RESTART</span>
                  </button>
                  <button
                    type="button"
                    onClick={onExitToHub}
                    className="px-4 py-1.5 text-[11px] text-slate-300 hover:text-[#facc15] cursor-pointer whitespace-nowrap"
                  >
                    MAIN MENU
                  </button>
                </div>
              </div>
            )}

            {/* Infinite Mode Game Over Overlay */}
            {isInfinite && hud.matchStatus === 'lost' && (
              <div className="absolute inset-1.5 bg-[#091124]/95 flex flex-col items-center justify-center p-4 text-center space-y-3.5 z-10 border-2 border-[#facc15]">
                <div className="space-y-1">
                  <p className="font-pixel text-[9px] text-emerald-400">
                    {infiniteNewBest ? '★ NEW HI-SCORE! ★' : 'INFINITE CLASSIC'}
                  </p>
                  <h2 className="font-pixel text-sm sm:text-base text-[#facc15]">GAME OVER</h2>
                </div>

                <div className="w-full max-w-[190px] bg-[#0d152c] border-2 border-white/15 p-2.5 space-y-1 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-400">SCORE</span>
                    <span className="text-white font-bold tabular-nums">
                      {hud.score.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">BEST</span>
                    <span className="text-[#facc15] font-bold tabular-nums">
                      {displayBest.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">LEVEL</span>
                    <span className="text-sky-300 font-bold tabular-nums">{hud.level}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">LINES</span>
                    <span className="text-emerald-400 font-bold tabular-nums">{hud.lines}</span>
                  </div>
                </div>

                <div className="flex flex-col w-full max-w-[180px] gap-2">
                  <button
                    type="button"
                    onClick={initializeMatch}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 pixel-btn bg-[#C60B1E] text-white font-pixel text-[10px] cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    <span>PLAY AGAIN</span>
                  </button>
                  <button
                    type="button"
                    onClick={onExitToHub}
                    className="px-4 py-2 pixel-btn bg-[#1e293b] text-slate-100 font-pixel text-[9px] cursor-pointer whitespace-nowrap"
                  >
                    MAIN MENU
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Compact Side Rail */}
        <aside className="flex md:hidden flex-col justify-center gap-1.5 w-[90px] shrink-0">
          <div className="bg-[#0d152c]/95 border-2 border-[#38bdf8] p-1.5 space-y-1">
            <p className="font-pixel text-[8px] text-sky-300 text-center">HOLD</p>
            <div className="flex justify-center bg-[#0a2315] border border-black py-0.5">
              <canvas
                ref={mobileHoldCanvasRef}
                style={{ width: MOBILE_HOLD_W, height: MOBILE_HOLD_H }}
                className="pixelated"
                aria-label="Held Tetromino piece"
              />
            </div>
          </div>

          <div className="bg-[#0d152c]/95 border-2 border-[#38bdf8] p-1.5 space-y-1">
            <p className="font-pixel text-[8px] text-sky-300 text-center">NEXT</p>
            <div className="flex justify-center bg-[#0a2315] border border-black py-0.5">
              <canvas
                ref={mobileNextCanvasRef}
                style={{ width: MOBILE_NEXT_W, height: MOBILE_NEXT_H }}
                className="pixelated"
                aria-label="Next Tetromino pieces"
              />
            </div>
          </div>

          <div className="bg-[#0d152c]/95 border-2 border-[#38bdf8] px-2 py-1.5 space-y-1">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-slate-400">LVL</span>
              <span className="font-mono font-bold text-[#facc15] tabular-nums">{hud.level}</span>
            </div>
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-slate-400">LNS</span>
              <span className="font-mono font-bold text-white tabular-nums">{hud.lines}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => togglePause()}
            aria-label={hud.paused ? 'Resume match' : 'Pause match'}
            className="h-9 pixel-btn bg-[#1e293b] flex items-center justify-center gap-1 text-[10px] font-bold text-white cursor-pointer"
          >
            {hud.paused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{hud.paused ? 'PLAY' : 'PAUSE'}</span>
          </button>
        </aside>

        {/* Desktop Right Rail: Next Queue, Controls, Pause/Reset */}
        <aside className="hidden md:flex flex-col justify-center gap-2.5 w-[172px] lg:w-[190px] shrink-0">
          <div className="pixel-panel p-2.5 space-y-1.5">
            <p className="font-pixel text-[9px] text-sky-300">NEXT</p>
            <div className="flex justify-center bg-[#0a2315] border-2 border-black py-1">
              <canvas
                ref={nextCanvasRef}
                style={{ width: NEXT_W, height: NEXT_H }}
                className="pixelated"
                aria-label="Next three Tetromino pieces"
              />
            </div>
          </div>

          <div className="pixel-panel p-2.5 space-y-1">
            <p className="font-pixel text-[9px] text-[#facc15] mb-1">KEYS</p>
            <dl className="space-y-1 text-[10px]">
              <div className="flex items-center justify-between text-slate-300">
                <dt>MOVE</dt>
                <dd className="font-mono text-white">← / →</dd>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <dt>ROTATE</dt>
                <dd className="font-mono text-white">↑ / X / Z</dd>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <dt>DROP</dt>
                <dd className="font-mono text-white">↓ / SPC</dd>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <dt>HOLD/P</dt>
                <dd className="font-mono text-white">C / P</dd>
              </div>
            </dl>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => togglePause()}
              className="inline-flex items-center justify-center gap-1 px-2 py-2 pixel-btn bg-[#1e293b] text-[10px] font-bold text-white cursor-pointer whitespace-nowrap"
            >
              {hud.paused ? (
                <>
                  <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                  <span>PLAY</span>
                </>
              ) : (
                <>
                  <Pause className="w-3 h-3" aria-hidden="true" />
                  <span>PAUSE</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={initializeMatch}
              className="inline-flex items-center justify-center gap-1 px-2 py-2 pixel-btn bg-[#172554] text-[10px] font-bold text-sky-200 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>RESET</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Phone 8-Bit Arcade Touch Control Pad */}
      <div className="shrink-0 grid grid-cols-6 gap-1.5 md:hidden pt-0.5 pb-1">
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            movePiece(-1, 0);
          }}
          aria-label="Move Left"
          className="h-12 pixel-btn bg-[#1e293b] flex items-center justify-center text-white cursor-pointer touch-none"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            movePiece(0, 1, true);
          }}
          aria-label="Soft Drop"
          className="h-12 pixel-btn bg-[#1e293b] flex items-center justify-center text-white cursor-pointer touch-none"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            movePiece(1, 0);
          }}
          aria-label="Move Right"
          className="h-12 pixel-btn bg-[#1e293b] flex items-center justify-center text-white cursor-pointer touch-none"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            rotatePiece(1);
          }}
          aria-label="Rotate Piece"
          className="h-12 pixel-btn bg-[#1d4ed8] flex items-center justify-center text-white cursor-pointer touch-none"
        >
          <RotateCw className="w-5 h-5" />
        </button>
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            hardDrop();
          }}
          aria-label="Hard Drop"
          className="h-12 pixel-btn bg-[#C60B1E] flex items-center justify-center text-white cursor-pointer touch-none"
        >
          <ArrowDownToLine className="w-5 h-5" />
        </button>
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            holdPiece();
          }}
          aria-label="Hold Piece"
          className="h-12 pixel-btn bg-[#854d0e] flex items-center justify-center text-[#fef08a] cursor-pointer touch-none"
        >
          <Repeat className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
