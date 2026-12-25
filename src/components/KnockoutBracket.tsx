import React from 'react';
import {
  KNOCKOUT_MATCHES,
  MatchRecord,
  SPAIN_TEAM,
} from '../data/tournamentData';
import { NationFlag } from './NationFlag';
import { PixelTrophySprite } from './PixelSprites';

interface KnockoutBracketProps {
  currentMatchday: number;
  matchHistory: MatchRecord[];
  champion?: boolean;
}

export const KnockoutBracket: React.FC<KnockoutBracketProps> = ({
  currentMatchday,
  matchHistory,
  champion = false,
}) => {
  const historyByMatchday = new Map<number, MatchRecord>();
  for (const rec of matchHistory) {
    historyByMatchday.set(rec.matchday, rec);
  }

  return (
    <div className="space-y-2.5">
      {/* 5-Stage Play-Off Road Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
        {KNOCKOUT_MATCHES.map((fix) => {
          const completed = historyByMatchday.get(fix.matchday);
          const isCurrent = !champion && !completed && fix.matchday === currentMatchday;
          const isFinal = fix.roundCode === 'FINAL';

          let cardClass = 'bg-[#091124] border-slate-700 text-slate-400';
          if (completed) {
            cardClass = 'bg-[#0a2315] border-emerald-500 text-white';
          } else if (isCurrent) {
            cardClass = isFinal
              ? 'bg-[#2a1a05] border-[#facc15] text-white shadow-[0_0_0_2px_rgba(250,204,21,0.3)]'
              : 'bg-[#172554] border-[#facc15] text-white';
          }

          return (
            <div
              key={fix.matchday}
              className={`border-2 p-2 flex flex-col justify-between gap-2 ${cardClass}`}
            >
              {/* Round Header */}
              <div className="flex items-center justify-between gap-1 border-b border-white/10 pb-1">
                <span
                  className={`font-pixel text-[8px] ${
                    isFinal
                      ? 'text-[#facc15]'
                      : isCurrent
                      ? 'text-[#facc15]'
                      : completed
                      ? 'text-emerald-400'
                      : 'text-slate-400'
                  }`}
                >
                  {fix.roundCode}
                </span>
                <span className="font-mono text-[9px] tabular-nums">
                  {completed ? (
                    <span className="text-emerald-400 font-bold">WIN</span>
                  ) : isCurrent ? (
                    <span className="text-[#facc15] font-bold">NEXT</span>
                  ) : (
                    <span className="text-slate-500">LVL {fix.startLevel}</span>
                  )}
                </span>
              </div>

              {/* Matchup Rows */}
              <div className="space-y-1 text-[11px]">
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <NationFlag team={SPAIN_TEAM} size="sm" />
                    <span
                      className={`font-mono font-bold truncate ${
                        completed || isCurrent ? 'text-white' : 'text-slate-400'
                      }`}
                    >
                      ESP
                    </span>
                  </div>
                  <span className="font-mono font-bold text-[#facc15] tabular-nums">
                    {completed ? completed.espGoals : isCurrent ? '•' : '-'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <NationFlag team={fix.opponent} size="sm" />
                    <span
                      className={`font-mono truncate ${
                        isCurrent ? 'text-white font-bold' : 'text-slate-300'
                      }`}
                    >
                      {fix.opponent.code}
                    </span>
                  </div>
                  <span className="font-mono text-slate-300 tabular-nums">
                    {completed ? completed.oppGoals : '-'}
                  </span>
                </div>
              </div>

              {/* Footer Info */}
              <div className="border-t border-white/10 pt-1 flex items-center justify-between text-[9px] font-mono tabular-nums">
                {completed ? (
                  <>
                    <span className="text-slate-400">PTS</span>
                    <span className="text-emerald-300 font-bold">
                      {completed.score.toLocaleString()}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-slate-400">GOAL</span>
                    <span className={isCurrent ? 'text-[#facc15] font-bold' : 'text-slate-500'}>
                      {(fix.targetScore / 1000).toFixed(fix.targetScore % 1000 === 0 ? 0 : 1)}K
                    </span>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* World Champion Pedestal Footer */}
      <div className="flex items-center justify-between gap-2 bg-[#091124] border-2 border-white/10 px-3 py-1.5 text-[10px]">
        <span className="text-slate-300">
          {champion
            ? 'SPAIN CONQUERED ALL 5 PLAY-OFF ROUNDS!'
            : 'SINGLE-ELIMINATION PLAY-OFFS · WIN ALL 5 TO LIFT THE CUP'}
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          <PixelTrophySprite className="w-5 h-5" />
          <span className="font-pixel text-[8px] text-[#facc15]">
            {champion ? 'ESP' : 'FINAL'}
          </span>
        </div>
      </div>
    </div>
  );
};
