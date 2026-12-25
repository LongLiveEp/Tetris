export type PieceType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

export interface PieceStyle {
  color: string;
  light: string;
  dark: string;
  matrix: number[][];
}

export interface ActivePiece {
  type: PieceType;
  matrix: number[][];
  x: number;
  y: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface FloatingCallout {
  text: string;
  color: string;
  size: number;
  x: number;
  y: number;
  life: number;
}

export interface HudSnapshot {
  score: number;
  targetScore: number;
  level: number;
  lines: number;
  tetrises: number;
  combo: number;
  maxCombo: number;
  espGoals: number;
  oppGoals: number;
  matchMinute: number;
  commentary: string;
  paused: boolean;
  matchStatus: 'playing' | 'won' | 'lost';
}

export const COLS = 10;
export const ROWS = 20;
export const BLOCK_SIZE = 32;
export const BOARD_WIDTH = COLS * BLOCK_SIZE;
export const BOARD_HEIGHT = ROWS * BLOCK_SIZE;

export const PIECES: Record<PieceType, PieceStyle> = {
  I: {
    color: '#22d3ee',
    light: '#a5f3fc',
    dark: '#0891b2',
    matrix: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  },
  O: {
    color: '#facc15',
    light: '#fef08a',
    dark: '#ca8a04',
    matrix: [
      [1, 1],
      [1, 1],
    ],
  },
  T: {
    color: '#c084fc',
    light: '#e9d5ff',
    dark: '#7e22ce',
    matrix: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  S: {
    color: '#4ade80',
    light: '#bbf7d0',
    dark: '#16a34a',
    matrix: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
  },
  Z: {
    color: '#f87171',
    light: '#fecaca',
    dark: '#dc2626',
    matrix: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
  },
  J: {
    color: '#60a5fa',
    light: '#bfdbfe',
    dark: '#2563eb',
    matrix: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  L: {
    color: '#fb923c',
    light: '#fed7aa',
    dark: '#ea580c',
    matrix: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
};

const ALL_TYPES: PieceType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

export function createEmptyBoard(): (PieceType | null)[][] {
  return Array.from({ length: ROWS }, () => Array<PieceType | null>(COLS).fill(null));
}

export function generateShuffledBag(): PieceType[] {
  const bag = [...ALL_TYPES];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

export function cloneMatrix(m: number[][]): number[][] {
  return m.map((row) => [...row]);
}

export function rotateMatrix(m: number[][], dir: 1 | -1): number[][] {
  const n = m.length;
  const res = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (dir === 1) res[x][n - 1 - y] = m[y][x];
      else res[n - 1 - x][y] = m[y][x];
    }
  }
  return res;
}

export function collides(
  board: (PieceType | null)[][],
  matrix: number[][],
  ox: number,
  oy: number
): boolean {
  for (let y = 0; y < matrix.length; y++) {
    for (let x = 0; x < matrix[y].length; x++) {
      if (!matrix[y][x]) continue;
      const bx = ox + x;
      const by = oy + y;
      if (bx < 0 || bx >= COLS || by >= ROWS) return true;
      if (by >= 0 && board[by][bx] !== null) return true;
    }
  }
  return false;
}

export function getGhostY(board: (PieceType | null)[][], piece: ActivePiece): number {
  let gy = piece.y;
  while (!collides(board, piece.matrix, piece.x, gy + 1)) {
    gy += 1;
  }
  return gy;
}

export function getWallKicks(type: PieceType): [number, number][] {
  if (type === 'I') {
    return [
      [0, 0],
      [-1, 0],
      [1, 0],
      [-2, 0],
      [2, 0],
      [0, -1],
      [0, -2],
    ];
  }
  return [
    [0, 0],
    [-1, 0],
    [1, 0],
    [0, -1],
    [-1, -1],
    [1, -1],
    [0, -2],
  ];
}

export function getDropIntervalMs(level: number): number {
  const speedTable = [800, 710, 625, 545, 470, 400, 335, 275, 225, 180, 145, 115, 92, 74, 60, 48];
  const idx = Math.max(0, Math.min(speedTable.length - 1, level - 1));
  return speedTable[idx];
}

export function configureHiDpiCanvas(
  canvas: HTMLCanvasElement,
  logicalWidth: number,
  logicalHeight: number
): CanvasRenderingContext2D | null {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== logicalWidth * dpr || canvas.height !== logicalHeight * dpr) {
    canvas.width = logicalWidth * dpr;
    canvas.height = logicalHeight * dpr;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export function drawPitchBackground(ctx: CanvasRenderingContext2D): void {
  // Crisp 8-bit alternating mowed emerald pitch stripes
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const band = Math.floor(r / 2) % 2;
      const checker = (band + (c % 2)) % 2 === 0;
      ctx.fillStyle = band === 0 ? (checker ? '#113a22' : '#0f331e') : checker ? '#15472a' : '#123d24';
      ctx.fillRect(c * BLOCK_SIZE, r * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
    }
  }

  // Crisp 8-bit white pitch lines
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2;

  // Touchline perimeter
  ctx.strokeRect(4, 4, BOARD_WIDTH - 8, BOARD_HEIGHT - 8);

  // Halfway line
  ctx.beginPath();
  ctx.moveTo(4, BOARD_HEIGHT / 2);
  ctx.lineTo(BOARD_WIDTH - 4, BOARD_HEIGHT / 2);
  ctx.stroke();

  // Stepped 8-bit center box
  ctx.strokeRect(BOARD_WIDTH / 2 - 44, BOARD_HEIGHT / 2 - 44, 88, 88);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.fillRect(BOARD_WIDTH / 2 - 3, BOARD_HEIGHT / 2 - 3, 6, 6);

  // Top & Bottom penalty boxes
  ctx.strokeRect(BOARD_WIDTH / 2 - 76, 4, 152, 60);
  ctx.strokeRect(BOARD_WIDTH / 2 - 38, 4, 76, 24);
  ctx.strokeRect(BOARD_WIDTH / 2 - 76, BOARD_HEIGHT - 64, 152, 60);
  ctx.strokeRect(BOARD_WIDTH / 2 - 38, BOARD_HEIGHT - 28, 76, 24);

  // Pixel grid lines
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.lineWidth = 1;
  for (let c = 1; c < COLS; c++) {
    ctx.beginPath();
    ctx.moveTo(c * BLOCK_SIZE + 0.5, 0);
    ctx.lineTo(c * BLOCK_SIZE + 0.5, BOARD_HEIGHT);
    ctx.stroke();
  }
  for (let r = 1; r < ROWS; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * BLOCK_SIZE + 0.5);
    ctx.lineTo(BOARD_WIDTH, r * BLOCK_SIZE + 0.5);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawTetrominoCell(
  ctx: CanvasRenderingContext2D,
  col: number,
  row: number,
  size: number,
  type: PieceType,
  alpha = 1
): void {
  const p = PIECES[type];
  ctx.save();
  ctx.globalAlpha = alpha;
  const px = Math.floor(col * size);
  const py = Math.floor(row * size);
  const s = Math.floor(size);
  const b = Math.max(2, Math.floor(s * 0.14));

  // Crisp 8-bit black pixel outer frame
  ctx.fillStyle = '#090d16';
  ctx.fillRect(px, py, s, s);

  // Main flat 8-bit fill
  ctx.fillStyle = p.color;
  ctx.fillRect(px + 1, py + 1, s - 2, s - 2);

  // Top & Left bright stepped pixel bevel
  ctx.fillStyle = p.light;
  ctx.fillRect(px + 1, py + 1, s - 2, b);
  ctx.fillRect(px + 1, py + 1, b, s - 2);

  // Bottom & Right dark stepped pixel bevel
  ctx.fillStyle = p.dark;
  ctx.fillRect(px + 1, py + s - 1 - b, s - 2, b);
  ctx.fillRect(px + s - 1 - b, py + 1, b, s - 2);

  // Classic NES pixel specular glint dot
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + b + 1, py + b + 1, Math.max(2, Math.floor(b * 0.9)), Math.max(2, Math.floor(b * 0.9)));
  ctx.restore();
}

export function drawBoardFrame(
  ctx: CanvasRenderingContext2D,
  board: (PieceType | null)[][],
  current: ActivePiece | null,
  clearingRows: number[],
  clearAnimTimer: number,
  particles: Particle[],
  callouts: FloatingCallout[]
): void {
  drawPitchBackground(ctx);

  // Locked blocks
  for (let r = 0; r < ROWS; r++) {
    const isClearing = clearingRows.includes(r);
    for (let c = 0; c < COLS; c++) {
      const cell = board[r][c];
      if (!cell) continue;
      if (isClearing) {
        ctx.fillStyle = Math.floor(clearAnimTimer / 45) % 2 === 0 ? '#ffffff' : '#facc15';
        ctx.fillRect(c * BLOCK_SIZE + 1, r * BLOCK_SIZE + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
      } else {
        drawTetrominoCell(ctx, c, r, BLOCK_SIZE, cell);
      }
    }
  }

  // Active piece + pixelated ghost projection
  if (current && clearingRows.length === 0) {
    const { matrix, x, y, type } = current;
    const gy = getGhostY(board, current);

    ctx.save();
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (!matrix[r][c] || gy + r < 0) continue;
        const px = (x + c) * BLOCK_SIZE;
        const py = (gy + r) * BLOCK_SIZE;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.fillRect(px + 2, py + 2, BLOCK_SIZE - 4, BLOCK_SIZE - 4);
        ctx.strokeStyle = PIECES[type].light;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 2, py + 2, BLOCK_SIZE - 4, BLOCK_SIZE - 4);
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();

    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (matrix[r][c] && y + r >= 0) {
          drawTetrominoCell(ctx, x + c, y + r, BLOCK_SIZE, type);
        }
      }
    }
  }

  // Square pixel confetti particles
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = '#000000';
    ctx.fillRect(Math.floor(p.x) - 1, Math.floor(p.y) - 1, Math.ceil(p.size) + 2, Math.ceil(p.size) + 2);
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.floor(p.x), Math.floor(p.y), Math.ceil(p.size), Math.ceil(p.size));
    ctx.restore();
  }

  // 8-bit pixel callout banners on canvas
  for (const ft of callouts) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, ft.life * 1.35);
    const pxSize = Math.max(10, Math.round(ft.size * 0.56));
    ctx.font = `700 ${pxSize}px "Press Start 2P", monospace`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#000000';
    ctx.fillText(ft.text, Math.floor(ft.x) + 3, Math.floor(ft.y) + 3);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 4;
    ctx.strokeText(ft.text, Math.floor(ft.x), Math.floor(ft.y));
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, Math.floor(ft.x), Math.floor(ft.y));
    ctx.restore();
  }
}

export function drawMiniPreviewPiece(
  ctx: CanvasRenderingContext2D,
  type: PieceType,
  boxWidth: number,
  offsetY: number,
  boxHeight: number,
  cellSize = 20,
  alpha = 1
): void {
  const mat = PIECES[type].matrix;
  let minX = 99;
  let maxX = -1;
  let minY = 99;
  let maxY = -1;
  for (let r = 0; r < mat.length; r++) {
    for (let c = 0; c < mat[r].length; c++) {
      if (mat[r][c]) {
        minX = Math.min(minX, c);
        maxX = Math.max(maxX, c);
        minY = Math.min(minY, r);
        maxY = Math.max(maxY, r);
      }
    }
  }
  const w = (maxX - minX + 1) * cellSize;
  const h = (maxY - minY + 1) * cellSize;
  const startX = (boxWidth - w) / 2;
  const startY = offsetY + (boxHeight - h) / 2;

  for (let r = minY; r <= maxY; r++) {
    for (let c = minX; c <= maxX; c++) {
      if (!mat[r][c]) continue;
      drawTetrominoCell(
        ctx,
        (startX + (c - minX) * cellSize) / cellSize,
        (startY + (r - minY) * cellSize) / cellSize,
        cellSize,
        type,
        alpha
      );
    }
  }
}
