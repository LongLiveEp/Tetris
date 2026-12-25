import React from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  GROUP_STAGE_COUNT,
  GroupFixture,
  MatchRecord,
  SPAIN_MATCHES,
  SPAIN_TEAM,
  SavedRecords,
  StandingRow,
} from '../data/tournamentData';
import { soundEngine } from '../engine/sound';
import { KnockoutBracket } from './KnockoutBracket';
import { NationFlag } from './NationFlag';
import { PixelTrophySprite } from './PixelSprites';
import { StandingsTable } from './StandingsTable';

interface PreMatchViewProps {
  fixture: GroupFixture;
  standings: Record<string, StandingRow>;
  matchHistory: MatchRecord[];
  records: SavedRecords;
  onKickOff: () => void;
  onBackToHub: () => void;
}

export const PreMatchView: React.FC<PreMatchViewProps> = ({
  fixture,
  standings,
  matchHistory,
  records,
  onKickOff,
  onBackToHub,
}) => {
  const bestForMatch = records.bestMatchScores[fixture.matchday] ?? 0;
  const isKnockout = fixture.stage === 'knockout';
  const isFinal = fixture.roundCode === 'FINAL';

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-6">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            soundEngine.menuSelect();
            onBackToHub();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 pixel-btn bg-[#1e293b] text-xs text-slate-100 cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>MENU</span>
        </button>
        <span className="font-pixel text-[9px] sm:text-[10px] text-[#facc15] text-right">
          {isFinal
            ? `THE FINAL · MATCH ${fixture.matchday} / ${SPAIN_MATCHES.length}`
            : isKnockout
            ? `PLAY-OFFS · ${fixture.roundLabel}`
            : `GROUP H · MATCH ${fixture.matchday} / ${GROUP_STAGE_COUNT}`}
        </span>
      </div>

      {/* Matchday Tunnel Panel */}
      <section className="pixel-panel-gold p-5 sm:p-6 text-center space-y-5">
        <div className="space-y-1.5">
          <p className="text-[11px] text-sky-300">
            {fixture.stakes.toUpperCase()} · {fixture.venue.toUpperCase()}
          </p>
          <div className="flex items-center justify-center gap-2.5">
            {isFinal && <PixelTrophySprite className="w-7 h-7 shrink-0" />}
            <h1
              className={`font-pixel text-base sm:text-xl leading-snug ${
                isFinal ? 'text-[#facc15]' : 'text-white'
              }`}
            >
              {isFinal ? 'WORLD FINAL KICK-OFF' : `${fixture.roundLabel} KICK-OFF`}
            </h1>
            {isFinal && <PixelTrophySprite className="w-7 h-7 shrink-0" />}
          </div>
        </div>

        {/* Versus Row */}
        <div className="grid grid-cols-3 items-center max-w-md mx-auto gap-3">
          <div className="flex flex-col items-center gap-2">
            <NationFlag team={SPAIN_TEAM} size="xl" />
            <p className="font-pixel text-[10px] sm:text-xs text-white">SPAIN</p>
          </div>

          <span className="font-pixel text-base sm:text-xl text-[#facc15]">VS</span>

          <div className="flex flex-col items-center gap-2">
            <NationFlag team={fixture.opponent} size="xl" />
            <p className="font-pixel text-[10px] sm:text-xs text-white leading-snug">
              {fixture.opponent.name.toUpperCase()}
            </p>
          </div>
        </div>

        {/* Objective Strip */}
        <div className="grid grid-cols-3 gap-2 max-w-lg mx-auto bg-[#091124] border-2 border-white/15 p-3">
          <div>
            <p className="text-[10px] text-slate-400">WIN TARGET</p>
            <p className="font-mono text-sm sm:text-base font-bold text-emerald-400 tabular-nums mt-0.5">
              {fixture.targetScore.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400">SPEED</p>
            <p className="font-mono text-sm sm:text-base font-bold text-[#facc15] tabular-nums mt-0.5">
              LVL {fixture.startLevel}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400">BEST</p>
            <p className="font-mono text-sm sm:text-base font-bold text-white tabular-nums mt-0.5">
              {bestForMatch > 0 ? bestForMatch.toLocaleString() : '—'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.menuSelect();
            onKickOff();
          }}
          className="inline-flex items-center justify-center gap-2 px-8 py-3.5 pixel-btn bg-[#C60B1E] text-white font-pixel text-xs sm:text-sm cursor-pointer whitespace-nowrap"
        >
          <span aria-hidden="true">▶</span>
          <span>
            {isFinal
              ? 'KICK OFF THE FINAL'
              : isKnockout
              ? `KICK OFF ${fixture.roundCode}`
              : 'KICK OFF MATCH'}
          </span>
        </button>
      </section>

      {/* Group H Table (Group Stage) or Play-Off Bracket (Knockout Stage) */}
      {isKnockout ? (
        <section className="pixel-panel p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-pixel text-[10px] sm:text-xs text-[#facc15]">
              PLAY-OFF STAGE BRACKET
            </h2>
            {fixture.bracketNote && (
              <span className="text-[11px] text-sky-300">{fixture.bracketNote}</span>
            )}
          </div>
          <KnockoutBracket
            currentMatchday={fixture.matchday}
            matchHistory={matchHistory}
          />
        </section>
      ) : (
        <section className="pixel-panel p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-pixel text-[10px] sm:text-xs text-[#facc15]">GROUP H TABLE</h2>
            {fixture.otherMatch && (
              <span className="text-[11px] text-slate-300">
                OTHER MATCH: {fixture.otherMatch.home.toUpperCase()} VS{' '}
                {fixture.otherMatch.away.toUpperCase()}
              </span>
            )}
          </div>
          <StandingsTable standings={standings} caption="Group H standings before match" />
        </section>
      )}
    </div>
  );
};
