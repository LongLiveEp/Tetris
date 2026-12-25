import React from 'react';
import { MatchRecord, SPAIN_MATCHES, SPAIN_TEAM, StandingRow } from '../data/tournamentData';
import { soundEngine } from '../engine/sound';
import { KnockoutBracket } from './KnockoutBracket';
import { NationFlag } from './NationFlag';
import { PixelTrophySprite } from './PixelSprites';
import { StandingsTable } from './StandingsTable';

interface ChampionViewProps {
  matchHistory: MatchRecord[];
  standings: Record<string, StandingRow>;
  isNewRecord: boolean;
  onPlayAgain: () => void;
  onBackToHub: () => void;
}

export const ChampionView: React.FC<ChampionViewProps> = ({
  matchHistory,
  standings,
  isNewRecord,
  onPlayAgain,
  onBackToHub,
}) => {
  const totalScore = matchHistory.reduce((acc, m) => acc + m.score, 0);
  const totalLines = matchHistory.reduce((acc, m) => acc + m.lines, 0);
  const totalTetrises = matchHistory.reduce((acc, m) => acc + m.tetrises, 0);

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-6">
      <section className="pixel-panel-gold p-5 sm:p-6 text-center space-y-4">
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-4">
            <NationFlag team={SPAIN_TEAM} size="lg" />
            <PixelTrophySprite className="w-16 h-16" />
            <NationFlag team={SPAIN_TEAM} size="lg" />
          </div>
          <p className="font-pixel text-[9px] sm:text-[10px] text-emerald-400">
            2026 TETRIS WORLD CHAMPIONSHIP {isNewRecord ? '· NEW HI-SCORE!' : '· UNDEFEATED RUN'}
          </p>
          <h1 className="font-pixel text-base sm:text-2xl text-[#facc15] leading-snug">
            SPAIN ARE WORLD CHAMPIONS!
          </h1>
        </div>

        {/* Aggregate Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-xl mx-auto bg-[#091124] border-2 border-white/15 p-3">
          <div>
            <p className="text-[10px] text-slate-400">RECORD</p>
            <p className="font-mono text-lg font-bold text-emerald-400 tabular-nums">
              {matchHistory.length} / {SPAIN_MATCHES.length} W
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400">TOTAL PTS</p>
            <p className="font-mono text-lg font-bold text-white tabular-nums">
              {totalScore.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400">LINES</p>
            <p className="font-mono text-lg font-bold text-white tabular-nums">{totalLines}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400">GOLAZOS</p>
            <p className="font-mono text-lg font-bold text-[#facc15] tabular-nums">
              {totalTetrises}
            </p>
          </div>
        </div>

        {/* Full 8-Match Road to the Trophy Recap */}
        <div className="max-w-lg mx-auto bg-[#091124] border-2 border-white/15 divide-y divide-white/10 px-3 text-left">
          {matchHistory.map((m) => (
            <div key={m.matchday} className="flex items-center justify-between gap-2 py-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`font-mono text-[10px] w-11 shrink-0 font-bold ${
                    m.roundCode === 'FINAL'
                      ? 'text-[#facc15]'
                      : m.stage === 'knockout'
                      ? 'text-sky-300'
                      : 'text-slate-400'
                  }`}
                >
                  {m.roundCode}
                </span>
                <NationFlag team={SPAIN_TEAM} size="sm" />
                <span className="font-mono font-bold text-[#facc15] tabular-nums">
                  {m.espGoals}-{m.oppGoals}
                </span>
                <NationFlag team={m.opponent} size="sm" />
                <span className="text-white truncate">{m.opponent.name}</span>
              </div>
              <span className="font-mono text-emerald-400 tabular-nums shrink-0">
                {m.score.toLocaleString()}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.menuSelect();
              onPlayAgain();
            }}
            className="px-6 py-3 pixel-btn bg-[#C60B1E] text-white font-pixel text-xs cursor-pointer whitespace-nowrap"
          >
            ▶ DEFEND THE TITLE
          </button>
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

      <section className="pixel-panel p-4 space-y-3">
        <h2 className="font-pixel text-[10px] sm:text-xs text-[#facc15]">
          FINAL PLAY-OFF BRACKET
        </h2>
        <KnockoutBracket
          currentMatchday={SPAIN_MATCHES.length + 1}
          matchHistory={matchHistory}
          champion
        />
      </section>

      <section className="pixel-panel p-4 space-y-3">
        <h2 className="font-pixel text-[10px] sm:text-xs text-[#facc15]">FINAL GROUP H TABLE</h2>
        <StandingsTable standings={standings} caption="Final Group H standings" />
      </section>
    </div>
  );
};
