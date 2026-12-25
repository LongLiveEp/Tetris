import React from 'react';

/** Crisp 8-bit Spain #10 Red Football Jersey Sprite */
export const SpainJerseySprite: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <svg
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated ${className}`}
    aria-label="Spain number 10 kit"
    role="img"
  >
    {/* Outline */}
    <rect x="4" y="1" width="8" height="14" fill="#000" />
    <rect x="1" y="3" width="14" height="5" fill="#000" />
    {/* Main Red Shirt */}
    <rect x="5" y="2" width="6" height="12" fill="#C60B1E" />
    <rect x="2" y="4" width="12" height="3" fill="#C60B1E" />
    {/* Gold Collar & Sleeve Trim */}
    <rect x="6" y="2" width="4" height="1" fill="#FFC400" />
    <rect x="2" y="6" width="2" height="1" fill="#FFC400" />
    <rect x="12" y="6" width="2" height="1" fill="#FFC400" />
    {/* Pixel Number 10 in Gold */}
    <rect x="6" y="6" width="1" height="5" fill="#FFC400" />
    <rect x="8" y="6" width="3" height="1" fill="#FFC400" />
    <rect x="8" y="10" width="3" height="1" fill="#FFC400" />
    <rect x="8" y="6" width="1" height="5" fill="#FFC400" />
    <rect x="10" y="6" width="1" height="5" fill="#FFC400" />
  </svg>
);

/** Crisp 8-bit Pixel Gear Icon for Top-Right Options Button */
export const PixelGearIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated ${className}`}
    aria-hidden="true"
  >
    <rect x="6" y="1" width="4" height="2" fill="currentColor" />
    <rect x="6" y="13" width="4" height="2" fill="currentColor" />
    <rect x="1" y="6" width="2" height="4" fill="currentColor" />
    <rect x="13" y="6" width="2" height="4" fill="currentColor" />
    <rect x="3" y="3" width="2" height="2" fill="currentColor" />
    <rect x="11" y="3" width="2" height="2" fill="currentColor" />
    <rect x="3" y="11" width="2" height="2" fill="currentColor" />
    <rect x="11" y="11" width="2" height="2" fill="currentColor" />
    <rect x="4" y="4" width="8" height="8" fill="currentColor" />
    <rect x="6" y="6" width="4" height="4" fill="#0d152c" />
  </svg>
);

/** Crisp 8-bit Golden Trophy Sprite */
export const PixelTrophySprite: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated ${className}`}
    aria-label="Championship trophy"
    role="img"
  >
    <rect x="4" y="1" width="8" height="7" fill="#facc15" />
    <rect x="5" y="2" width="2" height="4" fill="#fef9c3" />
    <rect x="2" y="2" width="2" height="4" fill="#eab308" />
    <rect x="12" y="2" width="2" height="4" fill="#eab308" />
    <rect x="6" y="8" width="4" height="3" fill="#ca8a04" />
    <rect x="4" y="11" width="8" height="2" fill="#facc15" />
    <rect x="3" y="13" width="10" height="2" fill="#78350f" />
    <rect x="3" y="15" width="10" height="1" fill="#000" />
  </svg>
);
