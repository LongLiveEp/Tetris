import React from 'react';
import {
  GROUP_STAGE_COUNT,
  GroupFixture,
  MatchRecord,
  SPAIN_TEAM,
  StandingRow,
} from '../data/tournamentData';
import { soundEngine } from '../engine/sound';
import { KnockoutBracket } from './KnockoutBracket';
import { NationFlag } from './NationFlag';
import { StandingsTable } from './StandingsTable';

interface PostMatchViewProps {
  won: boolean;
  fixture: GroupFixture;
  result: MatchRecord;
  standings: Record<string, StandingRow>;
  matchHistory: MatchRecord[];
  isLastMatch: boolean;
  onContinue: () => void;
  onRematch: () => void;
  onBackToHub: () => void;
}

export const PostMatchView: React.FC<PostMatchViewProps> = ({
  won,
  fixture,
  result,
  standings,
  matchHistory,
  isLastMatch,
  onContinue,
  onRematch,
  onBackToHub,
}) => {
  const isKnockout = fixture.stage === 'knockout';
  const isFinal = fixture.roundCode === 'FINAL';
  const isGroupComplete = won && fixture.matchday === GROUP_STAGE_COUNT;

  const headline = (() => {
    if (!won) {
      return isKnockout ? 'KNOCKED OUT — PLAY REMATCH?' : 'CAUGHT ON THE BREAK';
    }
    if (isFinal) return 'SPAIN ARE WORLD CHAMPIONS!';
    if (fixture.roundCode === 'SF') return 'SPAIN REACHES THE FINAL!';
    if (isKnockout) return `SPAIN WINS ${fixture.roundLabel}!`;
    if (isGroupComplete) return 'GROUP H WINNERS! ON TO PLAY-OFFS!';
    return 'SPAIN TAKES 3 POINTS!';
  })();

  const continueLabel = (() => {
    if (isLastMatch) return '★ LIFT THE TROPHY';
    if (isGroupComplete) return '▶ ENTER PLAY-OFFS (R32)';
    if (fixture.roundCode === 'SF') return '▶ ADVANCE TO THE FINAL';
    if (isKnockout) return '▶ NEXT PLAY-OFF ROUND';
    return '▶ NEXT MATCH';
  })();

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-6">
      <section
        className={`p-5 sm:p-6 text-center space-y-4 ${
          won ? 'pixel-panel-gold' : 'pixel-panel'
        }`}
      >
        <div className="space-y-1.5">
          <p
            className={`font-pixel text-[9px] sm:text-[10px] ${
              won ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {won
              ? `FULL TIME · VICTORY · ${fixture.roundLabel}`
              : `FULL TIME · TOPPED OUT · ${fixture.roundLabel}`}
          </p>
          <h1
            className={`font-pixel text-base sm:text-xl leading-snug ${
              won && isFinal ? 'text-[#facc15]' : 'text-white'
            }`}
          >
            {headline}
          </h1>
        </div>

        {/* Arcade Scoreline */}
        <div className="inline-flex items-center justify-center gap-4 px-5 py-3 bg-[#091124] border-2 border-[#38bdf8]">
          <div className="flex items-center gap-2">
            <NationFlag team={SPAIN_TEAM} size="md" />
            <span className="font-pixel text-xs text-white">ESP</span>
          </div>
          <span className="font-pixel text-lg sm:text-xl text-[#facc15] tabular-nums">
            {result.espGoals} - {result.oppGoals}
          </span>
          <div className="flex items-center gap-2">
            <span className="font-pixel text-xs text-white">{fixture.opponent.code}</span>
            <NationFlag team={fixture.opponent} size="md" />
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-xl mx-auto bg-[#091124] border-2 border-white/15 p-3">
          <div>
            <p className="text-[10px] text-slate-400">SCORE</p>
            <p className="font-mono text-base font-bold text-white tabular-nums">
              {result.score.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400">TARGET</p>
            <p className="font-mono text-base font-bold text-emerald-400 tabular-nums">
              {fixture.targetScore.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400">LINES</p>
            <p className="font-mono text-base font-bold text-white tabular-nums">{result.lines}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400">GOLAZOS</p>
            <p className="font-mono text-base font-bold text-[#facc15] tabular-nums">
              {result.tetrises}
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-300">
          {won
            ? fixture.otherMatch
              ? `OTHER RESULT: ${fixture.otherMatch.home.toUpperCase()} ${fixture.otherMatch.hg} - ${fixture.otherMatch.ag} ${fixture.otherMatch.away.toUpperCase()}`
              : fixture.bracketNote ?? 'SPAIN MARCHES ON!'
            : `NEEDED ${fixture.targetScore.toLocaleString()} PTS. PLAY THE REMATCH!`}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          {won ? (
            <button
              type="button"
              onClick={() => {
                soundEngine.menuSelect();
                onContinue();
              }}
              className="px-6 py-3 pixel-btn bg-[#C60B1E] text-white font-pixel text-xs cursor-pointer whitespace-nowrap"
            >
              {continueLabel}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundEngine.menuSelect();
                onRematch();
              }}
              className="px-6 py-3 pixel-btn bg-[#C60B1E] text-white font-pixel text-xs cursor-pointer whitespace-nowrap"
            >
              ↺ REMATCH
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              soundEngine.menuSelect();
              onBackToHub();
            }}
            className="px-4 py-3 pixel-btn bg-[#1e293b] text-slate-100 font-pixel text-[10px] cursor-pointer whitespace-nowrap"
          >
            MAIN MENU
          </button>
        </div>
      </section>

      {isKnockout ? (
        <section className="pixel-panel p-4 space-y-3">
          <h2 className="font-pixel text-[10px] sm:text-xs text-[#facc15]">
            UPDATED PLAY-OFF BRACKET
          </h2>
          <KnockoutBracket
            currentMatchday={won ? fixture.matchday + 1 : fixture.matchday}
            matchHistory={matchHistory}
            champion={won && isFinal}
          />
        </section>
      ) : (
        <section className="pixel-panel p-4 space-y-3">
          <h2 className="font-pixel text-[10px] sm:text-xs text-[#facc15]">
            {isGroupComplete ? 'FINAL GROUP H TABLE · QUALIFIED!' : 'UPDATED GROUP H TABLE'}
          </h2>
          <StandingsTable standings={standings} caption="Updated Group H standings" />
        </section>
      )}
    </div>
  );
};
