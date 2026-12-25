import React from 'react';
import { Volume2, VolumeX, Music, X } from 'lucide-react';
import { SavedRecords } from '../data/tournamentData';

interface OptionsModalProps {
  soundOn: boolean;
  musicOn: boolean;
  musicVolume: number;
  records: SavedRecords;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onChangeMusicVolume: (vol: number) => void;
  onClose: () => void;
}

export const OptionsModal: React.FC<OptionsModalProps> = ({
  soundOn,
  musicOn,
  musicVolume,
  records,
  onToggleSound,
  onToggleMusic,
  onChangeMusicVolume,
  onClose,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="options-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md pixel-panel-gold p-4 sm:p-5 space-y-4 max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-white/15 pb-3">
          <h2 id="options-modal-title" className="font-pixel text-xs sm:text-sm text-[#facc15]">
            OPTIONS &amp; CONTROLS
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close options"
            className="w-8 h-8 pixel-btn bg-[#1e293b] text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Audio Toggles & OST Volume */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="font-pixel text-[9px] text-sky-300">AUDIO</p>
            <p className="text-[10px] text-[#facc15]">OST: THE GOLDEN GOAL</p>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundOn}
              className={`pixel-btn py-2.5 px-3 text-xs flex items-center justify-center gap-2 cursor-pointer ${
                soundOn ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-300'
              }`}
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>SFX: {soundOn ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleMusic}
              aria-pressed={musicOn}
              className={`pixel-btn py-2.5 px-3 text-xs flex items-center justify-center gap-2 cursor-pointer ${
                musicOn ? 'bg-amber-500 text-black font-bold' : 'bg-slate-700 text-slate-300'
              }`}
            >
              <Music className="w-4 h-4" />
              <span>OST: {musicOn ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          <label className="flex items-center justify-between gap-3 bg-[#091124] border-2 border-white/10 px-3 py-2 text-xs">
            <span className="text-slate-300 shrink-0">OST VOL</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(musicVolume * 100)}
              onChange={(e) => onChangeMusicVolume(Number(e.target.value) / 100)}
              className="w-full accent-[#facc15] cursor-pointer"
              aria-label="OST volume"
            />
            <span className="font-mono text-[#facc15] tabular-nums w-9 text-right shrink-0">
              {Math.round(musicVolume * 100)}%
            </span>
          </label>
        </div>

        {/* Controls Reference */}
        <div className="space-y-2 border-t-2 border-white/10 pt-3">
          <p className="font-pixel text-[9px] text-sky-300">CONTROLS</p>
          <div className="space-y-1.5 text-xs bg-[#091124] border-2 border-white/10 p-3">
            <div className="flex justify-between">
              <span className="text-slate-300">MOVE</span>
              <span className="font-mono text-[#facc15]">← / → OR A / D</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">ROTATE CW / CCW</span>
              <span className="font-mono text-[#facc15]">↑ / X · Z</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">SOFT DROP</span>
              <span className="font-mono text-[#facc15]">↓ OR S</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">HARD DROP</span>
              <span className="font-mono text-[#facc15]">SPACE</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">HOLD PIECE</span>
              <span className="font-mono text-[#facc15]">C OR SHIFT</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">PAUSE</span>
              <span className="font-mono text-[#facc15]">P OR ESC</span>
            </div>
          </div>
        </div>

        {/* Scoring & Records */}
        <div className="border-t-2 border-white/10 pt-3 space-y-1 text-xs text-slate-300">
          <p className="font-pixel text-[9px] text-sky-300">SCORING (X LEVEL)</p>
          <p>1 LINE: 100 · 2 LINES: 300 · 3 LINES: 500 · 4 LINES (GOLAZO): 800</p>
          {records.bestTournamentScore > 0 && (
            <p className="text-[#facc15] font-mono tabular-nums pt-1">
              TOURNAMENT BEST: {records.bestTournamentScore.toLocaleString()} PTS · TITLES:{' '}
              {records.tournamentsWon}
            </p>
          )}
          {records.bestInfiniteScore > 0 && (
            <p className="text-emerald-400 font-mono tabular-nums">
              INFINITE BEST: {records.bestInfiniteScore.toLocaleString()} PTS · LVL{' '}
              {records.bestInfiniteLevel} ({records.bestInfiniteLines} LINES)
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 pixel-btn bg-[#C60B1E] text-white font-pixel text-xs cursor-pointer"
        >
          CLOSE
        </button>
      </div>
    </div>
  );
};
