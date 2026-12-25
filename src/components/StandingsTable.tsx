import React from 'react';
import { StandingRow, WC26_GROUPS, sortStandings } from '../data/tournamentData';
import { NationFlag } from './NationFlag';

interface StandingsTableProps {
  standings: Record<string, StandingRow>;
  caption?: string;
}

const GROUP_H_TEAM_MAP = new Map(WC26_GROUPS[0].teams.map((t) => [t.name, t]));

export const StandingsTable: React.FC<StandingsTableProps> = ({ standings, caption }) => {
  const rows = sortStandings(standings);

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-left border-collapse">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="border-b-2 border-[#38bdf8]/40 text-[11px] font-mono text-sky-300">
            <th className="py-2 pl-2 pr-1 w-8">#</th>
            <th className="py-2 px-2">NATION</th>
            <th className="py-2 px-1.5 text-right">P</th>
            <th className="py-2 px-1.5 text-right">W</th>
            <th className="py-2 px-1.5 text-right">D</th>
            <th className="py-2 px-1.5 text-right">L</th>
            <th className="py-2 px-1.5 text-right">GD</th>
            <th className="py-2 pl-1.5 pr-2 text-right">PTS</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10 text-xs">
          {rows.map((row, idx) => {
            const isSpain = row.name === 'Spain';
            const gd = row.gf - row.ga;
            const gdStr = gd > 0 ? `+${gd}` : `${gd}`;
            const teamMeta = GROUP_H_TEAM_MAP.get(row.name) ?? {
              name: row.name,
              code: row.code,
              colors: ['#334155', '#64748b', '#334155'] as [string, string, string],
            };
            const qualifies = idx < 2 && row.p > 0;

            return (
              <tr
                key={row.name}
                className={
                  isSpain ? 'bg-[#C60B1E]/25 text-white font-bold' : 'text-slate-200'
                }
              >
                <td className="py-2 pl-2 pr-1 font-mono tabular-nums text-slate-400">
                  <span className={qualifies ? 'text-emerald-400 font-bold' : ''}>{idx + 1}</span>
                </td>
                <td className="py-2 px-2">
                  <div className="flex items-center gap-2 min-w-[125px]">
                    <NationFlag team={teamMeta} size="sm" />
                    <span className="truncate">{row.name}</span>
                    {qualifies && (
                      <span className="font-mono text-[10px] text-emerald-400">Q</span>
                    )}
                  </div>
                </td>
                <td className="py-2 px-1.5 text-right font-mono tabular-nums">{row.p}</td>
                <td className="py-2 px-1.5 text-right font-mono tabular-nums">{row.w}</td>
                <td className="py-2 px-1.5 text-right font-mono tabular-nums">{row.d}</td>
                <td className="py-2 px-1.5 text-right font-mono tabular-nums">{row.l}</td>
                <td className="py-2 px-1.5 text-right font-mono tabular-nums">{gdStr}</td>
                <td className="py-2 pl-1.5 pr-2 text-right font-mono tabular-nums font-bold text-[#facc15]">
                  {row.pts}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="flex items-center justify-between pt-2 px-2 text-[10px] text-slate-400">
        <span>TOP 2 QUALIFY FOR ROUND OF 32</span>
        <span className="font-mono text-emerald-400">Q · QUALIFIED</span>
      </div>
    </div>
  );
};
