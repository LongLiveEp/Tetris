import React from 'react';

interface PixelGameLogoProps {
  compact?: boolean;
}

/**
 * Centerpiece 8-bit arcade logo inspired by Reference Image 2:
 * TETRIS WORLD CHAMPIONSHIP with pixel tetrominoes, golden pixel football,
 * pixel trophy crest, and TOURNAMENT MODE ribbon.
 */
export const PixelGameLogo: React.FC<PixelGameLogoProps> = ({ compact = false }) => {
  return (
    <div className="flex flex-col items-center select-none text-center">
      {/* Main Logo Plate */}
      <div
        className={`relative inline-flex flex-col items-center bg-[#0d152c]/95 border-[3px] border-[#38bdf8] shadow-[0_6px_0_#000000] ${
          compact ? 'px-4 py-2.5' : 'px-5 sm:px-8 py-3 sm:py-4'
        }`}
      >
        {/* Decorative Corner Pixels */}
        <span className="absolute -top-1.5 -left-1.5 w-2.5 h-2.5 bg-[#facc15] border border-black" />
        <span className="absolute -top-1.5 -right-1.5 w-2.5 h-2.5 bg-[#facc15] border border-black" />
        <span className="absolute -bottom-1.5 -left-1.5 w-2.5 h-2.5 bg-[#facc15] border border-black" />
        <span className="absolute -bottom-1.5 -right-1.5 w-2.5 h-2.5 bg-[#facc15] border border-black" />

        {/* Top Row: Flanking Tetromino Sprites + TETRIS */}
        <div className="flex items-center justify-center gap-2 sm:gap-4">
          {/* Red Z/S Pixel Block (Left) */}
          <svg
            viewBox="0 0 18 12"
            shapeRendering="crispEdges"
            className={`${compact ? 'w-6 h-4' : 'w-8 h-5 sm:w-10 sm:h-7'} pixelated shrink-0`}
            aria-hidden="true"
          >
            <rect x="0" y="0" width="6" height="6" fill="#ef4444" stroke="#000" strokeWidth="1" />
            <rect x="6" y="0" width="6" height="6" fill="#ef4444" stroke="#000" strokeWidth="1" />
            <rect x="6" y="6" width="6" height="6" fill="#dc2626" stroke="#000" strokeWidth="1" />
            <rect x="12" y="6" width="6" height="6" fill="#dc2626" stroke="#000" strokeWidth="1" />
            <rect x="1" y="1" width="2" height="2" fill="#fca5a5" />
            <rect x="7" y="1" width="2" height="2" fill="#fca5a5" />
          </svg>

          <h1
            className={`font-pixel tracking-wider text-white leading-none ${
              compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-4xl lg:text-5xl'
            }`}
            style={{
              textShadow: '3px 3px 0 #000000, -2px -2px 0 #0284c7, 0 5px 0 #1e1b4b',
            }}
          >
            TETRIS
          </h1>

          {/* Green L/J Pixel Block (Right) */}
          <svg
            viewBox="0 0 18 12"
            shapeRendering="crispEdges"
            className={`${compact ? 'w-6 h-4' : 'w-8 h-5 sm:w-10 sm:h-7'} pixelated shrink-0`}
            aria-hidden="true"
          >
            <rect x="12" y="0" width="6" height="6" fill="#22c55e" stroke="#000" strokeWidth="1" />
            <rect x="0" y="6" width="6" height="6" fill="#16a34a" stroke="#000" strokeWidth="1" />
            <rect x="6" y="6" width="6" height="6" fill="#22c55e" stroke="#000" strokeWidth="1" />
            <rect x="12" y="6" width="6" height="6" fill="#22c55e" stroke="#000" strokeWidth="1" />
            <rect x="13" y="1" width="2" height="2" fill="#86efac" />
            <rect x="7" y="7" width="2" height="2" fill="#86efac" />
          </svg>
        </div>

        {/* Subtitle: WORLD CHAMPIONSHIP */}
        <p
          className={`font-pixel text-[#facc15] tracking-wide mt-1.5 sm:mt-2 ${
            compact ? 'text-[9px] sm:text-xs' : 'text-[10px] sm:text-sm lg:text-base'
          }`}
          style={{ textShadow: '2px 2px 0 #000000' }}
        >
          WORLD CHAMPIONSHIP
        </p>

        {/* Center Crest Row: Purple T, Blue J, Golden Pixel Football, Pixel Trophy, Yellow O */}
        {!compact && (
          <div className="flex items-center justify-center gap-2 sm:gap-3 mt-2 sm:mt-2.5">
            {/* Purple T-piece */}
            <svg viewBox="0 0 18 12" shapeRendering="crispEdges" className="w-7 h-5 sm:w-8 sm:h-5 pixelated" aria-hidden="true">
              <rect x="6" y="0" width="6" height="6" fill="#a855f7" stroke="#000" strokeWidth="1" />
              <rect x="0" y="6" width="6" height="6" fill="#9333ea" stroke="#000" strokeWidth="1" />
              <rect x="6" y="6" width="6" height="6" fill="#a855f7" stroke="#000" strokeWidth="1" />
              <rect x="12" y="6" width="6" height="6" fill="#9333ea" stroke="#000" strokeWidth="1" />
            </svg>

            {/* Golden Pixel Football */}
            <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="w-7 h-7 sm:w-9 sm:h-9 pixelated" aria-hidden="true">
              <rect x="4" y="1" width="8" height="14" fill="#facc15" />
              <rect x="2" y="3" width="12" height="10" fill="#facc15" />
              <rect x="1" y="5" width="14" height="6" fill="#eab308" />
              {/* Pixel outline */}
              <rect x="4" y="0" width="8" height="1" fill="#000" />
              <rect x="4" y="15" width="8" height="1" fill="#000" />
              <rect x="0" y="5" width="1" height="6" fill="#000" />
              <rect x="15" y="5" width="1" height="6" fill="#000" />
              {/* Pentagon seams */}
              <rect x="6" y="6" width="4" height="4" fill="#78350f" />
              <rect x="7" y="2" width="2" height="2" fill="#78350f" />
              <rect x="7" y="12" width="2" height="2" fill="#78350f" />
              <rect x="2" y="7" width="2" height="2" fill="#78350f" />
              <rect x="12" y="7" width="2" height="2" fill="#78350f" />
              {/* Highlight */}
              <rect x="4" y="3" width="2" height="2" fill="#fef9c3" />
            </svg>

            {/* Golden Pixel Trophy */}
            <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="w-7 h-7 sm:w-9 sm:h-9 pixelated" aria-hidden="true">
              <rect x="4" y="1" width="8" height="7" fill="#facc15" />
              <rect x="5" y="2" width="2" height="4" fill="#fef9c3" />
              <rect x="2" y="2" width="2" height="4" fill="#eab308" />
              <rect x="12" y="2" width="2" height="4" fill="#eab308" />
              <rect x="6" y="8" width="4" height="3" fill="#ca8a04" />
              <rect x="4" y="11" width="8" height="2" fill="#facc15" />
              <rect x="3" y="13" width="10" height="2" fill="#78350f" />
              <rect x="3" y="15" width="10" height="1" fill="#000" />
            </svg>

            {/* Yellow/Orange Block */}
            <svg viewBox="0 0 18 12" shapeRendering="crispEdges" className="w-7 h-5 sm:w-8 sm:h-5 pixelated" aria-hidden="true">
              <rect x="0" y="0" width="6" height="6" fill="#38bdf8" stroke="#000" strokeWidth="1" />
              <rect x="0" y="6" width="6" height="6" fill="#0284c7" stroke="#000" strokeWidth="1" />
              <rect x="6" y="6" width="6" height="6" fill="#38bdf8" stroke="#000" strokeWidth="1" />
              <rect x="12" y="6" width="6" height="6" fill="#38bdf8" stroke="#000" strokeWidth="1" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
};
