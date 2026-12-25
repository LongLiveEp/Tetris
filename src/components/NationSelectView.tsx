import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import {
  SPAIN_MATCHES,
  SPAIN_TEAM,
  SavedRecords,
  TeamInfo,
  WC26_GROUPS,
} from '../data/tournamentData';
import { soundEngine } from '../engine/sound';
import { NationFlag } from './NationFlag';
import { PixelGameLogo } from './PixelGameLogo';
import { PixelGearIcon, SpainJerseySprite } from './PixelSprites';

interface NationSelectViewProps {
  records: SavedRecords;
  onStartSpain: () => void;
  onStartInfinite: () => void;
  onLockedTeamClick: (team: TeamInfo) => void;
  onOpenOptions: () => void;
}

export const NationSelectView: React.FC<NationSelectViewProps> = ({
  records,
  onStartSpain,
  onStartInfinite,
  onLockedTeamClick,
  onOpenOptions,
}) => {
  const [showGroupsModal, setShowGroupsModal] = useState(false);
  const [groupFilter, setGroupFilter] = useState<'all' | 'active'>('all');

  const visibleGroups =
    groupFilter === 'active' ? WC26_GROUPS.filter((g) => g.featured) : WC26_GROUPS;

  const handlePlay = () => {
    soundEngine.menuSelect();
    onStartSpain();
  };

  return (
    <div className="relative h-[100dvh] w-full flex flex-col justify-between overflow-hidden px-3 sm:px-6 py-3 sm:py-5">
      {/* Top Bar: Best Score (Left) + Options Gear Icon (Right Corner) */}
      <div className="relative z-10 flex items-start justify-between gap-3 shrink-0">
        <div className="bg-[#0d152c]/90 border-2 border-[#38bdf8] px-3 py-1.5 shadow-[3px_3px_0_#000]">
          <p className="font-pixel text-[9px] sm:text-[10px] text-[#facc15] leading-snug tabular-nums">
            {records.bestTournamentScore > 0
              ? `HI-SCORE ${records.bestTournamentScore.toLocaleString()}`
              : 'FULL CUP · 8 MATCHES'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.menuSelect();
            onOpenOptions();
          }}
          aria-label="Open options"
          title="Options"
          className="w-11 h-11 pixel-btn bg-[#1e293b] text-[#facc15] flex items-center justify-center cursor-pointer shrink-0"
        >
          <PixelGearIcon className="w-6 h-6" />
        </button>
      </div>

      {/* Main Centerpiece: Big 8-Bit Logo + Flanking Arcade Cards + Centered PLAY Button */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center gap-3 sm:gap-5 max-w-5xl w-full mx-auto">
        {/* Big Logo in Center */}
        <PixelGameLogo />

        {/* Concept Menu Grid: Left Spain Card | Center Play Menu | Right Group Stage Card */}
        <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 items-center">
          {/* Left Panel: Selected Nation Spain (Desktop) */}
          <aside className="hidden md:flex md:col-span-4 flex-col items-center text-center pixel-panel p-3.5 lg:p-4 space-y-2.5">
            <p className="font-pixel text-[9px] lg:text-[10px] text-[#facc15] tracking-wide">
              SELECTED NATION: SPAIN
            </p>
            <div className="flex items-center justify-center gap-4 py-1">
              <NationFlag team={SPAIN_TEAM} size="xl" />
              <SpainJerseySprite className="w-12 h-12" />
            </div>
            <div className="space-y-0.5">
              <p className="font-pixel text-[10px] text-emerald-400">READY TO PLAY</p>
              <p className="text-xs text-slate-300">GROUP H · SEED 1</p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.menuSelect();
                setShowGroupsModal(true);
              }}
              className="w-full py-1.5 px-3 bg-[#172554] hover:bg-[#1e3a8a] border-2 border-[#38bdf8] text-[11px] text-sky-200 cursor-pointer transition-colors"
            >
              VIEW ALL 12 GROUPS
            </button>
          </aside>

          {/* Center Panel: Big PLAY Button in the Middle + Arcade Menu */}
          <section className="md:col-span-4 flex flex-col items-center w-full max-w-xs mx-auto">
            <div className="w-full pixel-panel-gold p-3.5 sm:p-4 space-y-2.5">
              {/* Mobile Compact Spain Indicator */}
              <div className="flex md:hidden items-center justify-between gap-2 pb-2 border-b-2 border-white/15">
                <div className="flex items-center gap-2">
                  <NationFlag team={SPAIN_TEAM} size="sm" />
                  <span className="font-pixel text-[9px] text-white">SPAIN · GRP H</span>
                </div>
                <span className="text-[11px] text-emerald-400 font-mono">M1: 2K PTS</span>
              </div>

              {/* Primary Big PLAY Button */}
              <button
                type="button"
                onClick={handlePlay}
                className="w-full py-3.5 sm:py-4 px-5 pixel-btn bg-[#C60B1E] text-white font-pixel text-sm sm:text-base tracking-wider cursor-pointer flex items-center justify-center gap-2.5"
              >
                <span aria-hidden="true">▶</span>
                <span>PLAY</span>
              </button>

              {/* Secondary Arcade Menu Choices */}
              <div className="space-y-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.menuSelect();
                    setShowGroupsModal(true);
                  }}
                  className="w-full py-2 px-3 bg-[#0f172a] hover:bg-[#1e293b] border-2 border-slate-600 hover:border-[#38bdf8] text-left text-xs text-slate-100 flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>SELECT NATION</span>
                  <span className="text-[#facc15]">ESP</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.menuSelect();
                    onStartInfinite();
                  }}
                  className="w-full py-2 px-3 bg-[#0a2315] hover:bg-[#14532d] border-2 border-emerald-500 hover:border-[#facc15] text-left text-xs text-white flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>INFINITE MODE</span>
                  <span className="text-emerald-400 font-mono">
                    {records.bestInfiniteScore > 0
                      ? records.bestInfiniteScore.toLocaleString()
                      : 'CLASSIC'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.menuSelect();
                    onOpenOptions();
                  }}
                  className="w-full py-2 px-3 bg-[#0f172a] hover:bg-[#1e293b] border-2 border-slate-600 hover:border-[#38bdf8] text-left text-xs text-slate-100 flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>CONTROLS &amp; OPTIONS</span>
                  <span className="text-slate-400">SET</span>
                </button>
              </div>
            </div>
          </section>

          {/* Right Panel: Road to the Final (Desktop) */}
          <aside className="hidden md:flex md:col-span-4 flex-col pixel-panel p-3.5 lg:p-4 space-y-2.5">
            <p className="font-pixel text-[9px] lg:text-[10px] text-[#facc15] text-center tracking-wide">
              ROAD TO THE FINAL · 8 MATCHES
            </p>

            {/* Match 1 Highlight */}
            <div className="bg-[#091124] border-2 border-white/15 p-2 text-center space-y-1.5">
              <p className="text-[11px] text-white font-bold">
                M1: SPAIN VS CAPE VERDE
              </p>
              <div className="flex items-center justify-center gap-3">
                <NationFlag team={SPAIN_TEAM} size="md" />
                <span className="font-pixel text-[9px] text-[#facc15]">VS</span>
                <NationFlag team={SPAIN_MATCHES[0].opponent} size="md" />
              </div>
              <p className="text-[11px] text-emerald-400 font-mono tabular-nums">
                GOAL: 2,000 PTS
              </p>
            </div>

            {/* Stage Breakdown */}
            <div className="space-y-1 text-[11px] text-slate-200">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate">GROUP H: CPV · KSA · URU</span>
                <span className="font-mono text-amber-300 tabular-nums shrink-0">3</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="truncate">PLAY-OFFS: R32 → FINAL</span>
                <span className="font-mono text-emerald-400 tabular-nums shrink-0">5</span>
              </div>
            </div>

            <p className="text-[10px] text-sky-300 text-center border-t-2 border-white/10 pt-1.5">
              WIN ALL 8 TO LIFT THE TROPHY
            </p>
          </aside>
        </div>
      </div>

      {/* Bottom Arcade Ticker Line */}
      <footer className="relative z-10 text-center shrink-0 pt-1">
        <p
          className="font-pixel text-[8px] sm:text-[10px] text-white tracking-wider"
          style={{ textShadow: '2px 2px 0 #000' }}
        >
          PRESS PLAY TO KICK OFF · 2026 TETRIS WORLD CHAMPIONSHIP
        </p>
      </footer>

      {/* All 12 Official 2026 Groups Browser Modal */}
      {showGroupsModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="groups-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5"
          onClick={() => setShowGroupsModal(false)}
        >
          <div
            className="w-full max-w-4xl max-h-[88dvh] flex flex-col pixel-panel overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b-2 border-[#38bdf8]/40 bg-[#091124] shrink-0">
              <div>
                <h2 id="groups-modal-title" className="font-pixel text-xs sm:text-sm text-[#facc15]">
                  CHOOSE NATION · 2026 GROUPS
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  SELECT SPAIN (GROUP H) FOR THE FULL GROUP + PLAY-OFF CUP
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGroupsModal(false)}
                aria-label="Close groups window"
                className="w-9 h-9 pixel-btn bg-[#1e293b] text-white flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-2 px-4 py-2.5 border-b-2 border-white/10 bg-[#0d152c] shrink-0">
              <button
                type="button"
                onClick={() => setGroupFilter('all')}
                className={`px-3 py-1.5 text-xs border-2 cursor-pointer ${
                  groupFilter === 'all'
                    ? 'bg-[#38bdf8] text-black border-black font-bold'
                    : 'bg-[#091124] text-slate-300 border-slate-600'
                }`}
              >
                ALL 12 GROUPS
              </button>
              <button
                type="button"
                onClick={() => setGroupFilter('active')}
                className={`px-3 py-1.5 text-xs border-2 cursor-pointer ${
                  groupFilter === 'active'
                    ? 'bg-[#facc15] text-black border-black font-bold'
                    : 'bg-[#091124] text-slate-300 border-slate-600'
                }`}
              >
                GROUP H (ACTIVE)
              </button>
            </div>

            {/* Scrollable 12-Group Grid */}
            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {visibleGroups.map((group) => (
                <div
                  key={group.id}
                  className={`border-2 p-3 ${
                    group.featured
                      ? 'bg-[#172554]/80 border-[#facc15]'
                      : 'bg-[#091124]/90 border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between pb-2 mb-2 border-b-2 border-white/10">
                    <span className="font-pixel text-[10px] text-white">GROUP {group.id}</span>
                    <span className="text-[10px] text-[#facc15]">
                      {group.featured ? 'PLAYABLE' : 'LOCKED'}
                    </span>
                  </div>

                  <div className="space-y-1">
                    {group.teams.map((team) => {
                      const playable = Boolean(team.playable);
                      return (
                        <button
                          key={team.name}
                          type="button"
                          onClick={() => {
                            if (playable) {
                              setShowGroupsModal(false);
                              handlePlay();
                            } else {
                              onLockedTeamClick(team);
                            }
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 text-xs border-2 cursor-pointer text-left ${
                            playable
                              ? 'bg-[#C60B1E] border-black text-white font-bold hover:brightness-110'
                              : 'bg-[#0f172a] border-transparent hover:border-slate-500 text-slate-300'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <NationFlag team={team} size="sm" />
                            <span className="truncate">{team.name}</span>
                          </span>
                          {playable ? (
                            <span className="font-pixel text-[8px] text-[#fef08a] shrink-0">
                              PLAY
                            </span>
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
