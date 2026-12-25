import React from 'react';

interface PixelStadiumBackdropProps {
  dimmed?: boolean;
}

/**
 * Full-bleed crisp 8-bit pixel-art football stadium background
 * inspired by classic 8-bit / 16-bit sports arenas:
 * banded blue sky, blocky clouds, twin floodlight towers,
 * crowded spectator stands, sunlit perimeter walls, checkered pixel pitch, and lush trees.
 */
export const PixelStadiumBackdrop: React.FC<PixelStadiumBackdropProps> = ({ dimmed = false }) => {
  // Deterministic pixel crowd rows on left and right grandstands
  const crowdColors = ['#93c5fd', '#e2e8f0', '#38bdf8', '#1e293b', '#facc15', '#ef4444', '#60a5fa'];

  const leftCrowd: { x: number; y: number; fill: string }[] = [];
  const rightCrowd: { x: number; y: number; fill: string }[] = [];

  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 18; col++) {
      const lx = col * 2;
      const ly = 39 + row * 2 + Math.floor(col * 0.28);
      if (lx < 34 - row * 0.7 && ly < 64) {
        leftCrowd.push({
          x: lx,
          y: ly,
          fill: crowdColors[(row * 5 + col * 3) % crowdColors.length],
        });
      }
      const rx = 158 - col * 2;
      const ry = 39 + row * 2 + Math.floor(col * 0.28);
      if (rx > 124 + row * 0.7 && ry < 64) {
        rightCrowd.push({
          x: rx,
          y: ry,
          fill: crowdColors[(row * 5 + col * 11 + 2) % crowdColors.length],
        });
      }
    }
  }

  // Checkered 8-bit pitch tiles
  const pitchStripes: { x: number; y: number; w: number; h: number; fill: string }[] = [];
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 14; c++) {
      const isDark = (r + c) % 2 === 0;
      pitchStripes.push({
        x: 24 + c * 8,
        y: 58 + r * 4,
        w: 8,
        h: 4,
        fill: isDark ? '#3fa34d' : '#65c466',
      });
    }
  }

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#0b1021]">
      <svg
        viewBox="0 0 160 90"
        preserveAspectRatio="xMidYMid slice"
        shapeRendering="crispEdges"
        className="w-full h-full pixelated"
        aria-hidden="true"
      >
        {/* Layered 8-bit Blue Sky */}
        <rect x="0" y="0" width="160" height="7" fill="#0055cc" />
        <rect x="0" y="7" width="160" height="7" fill="#0b77e6" />
        <rect x="0" y="14" width="160" height="7" fill="#2aa3ff" />
        <rect x="0" y="21" width="160" height="8" fill="#7dd3fc" />

        {/* Blocky Pixel Clouds */}
        <g className="animate-cloud-slow">
          {/* Cloud 1 */}
          <rect x="12" y="4" width="14" height="3" fill="#ffffff" />
          <rect x="15" y="2" width="8" height="2" fill="#ffffff" />
          <rect x="10" y="6" width="18" height="2" fill="#e0f2fe" />
          {/* Cloud 2 */}
          <rect x="52" y="5" width="10" height="2" fill="#ffffff" />
          <rect x="55" y="3" width="5" height="2" fill="#ffffff" />
          {/* Cloud 3 (Center) */}
          <rect x="70" y="6" width="20" height="3" fill="#ffffff" />
          <rect x="74" y="4" width="12" height="2" fill="#ffffff" />
          <rect x="72" y="9" width="16" height="2" fill="#e0f2fe" />
          {/* Cloud 4 */}
          <rect x="100" y="5" width="12" height="2" fill="#ffffff" />
          <rect x="103" y="3" width="6" height="2" fill="#ffffff" />
          {/* Cloud 5 */}
          <rect x="130" y="4" width="16" height="3" fill="#ffffff" />
          <rect x="134" y="2" width="9" height="2" fill="#ffffff" />
          <rect x="128" y="7" width="18" height="2" fill="#e0f2fe" />
        </g>

        {/* Distant Side Trees behind outer wall */}
        <g>
          <rect x="6" y="16" width="12" height="10" fill="#2e7d19" />
          <rect x="8" y="13" width="8" height="4" fill="#43a025" />
          <rect x="10" y="15" width="6" height="4" fill="#5ec234" />
          <rect x="142" y="16" width="12" height="10" fill="#2e7d19" />
          <rect x="144" y="13" width="8" height="4" fill="#43a025" />
          <rect x="143" y="15" width="6" height="4" fill="#5ec234" />
        </g>

        {/* Sunlit Warm Outer Stadium Walls (Left & Right) */}
        <rect x="0" y="25" width="26" height="16" fill="#f5b963" />
        <rect x="0" y="25" width="26" height="2" fill="#ffd48a" />
        <rect x="6" y="27" width="2" height="12" fill="#d99742" />
        <rect x="16" y="27" width="2" height="12" fill="#d99742" />

        <rect x="134" y="25" width="26" height="16" fill="#f5b963" />
        <rect x="134" y="25" width="26" height="2" fill="#ffd48a" />
        <rect x="142" y="27" width="2" height="12" fill="#d99742" />
        <rect x="152" y="27" width="2" height="12" fill="#d99742" />

        {/* Twin Floodlight Towers */}
        <g>
          {/* Left Tower */}
          <rect x="26" y="18" width="10" height="24" fill="#8b9bb4" />
          <rect x="26" y="18" width="2" height="24" fill="#5a6988" />
          <rect x="34" y="18" width="2" height="24" fill="#a8b8d0" />
          <rect x="27" y="13" width="8" height="5" fill="#475569" />
          <rect x="28" y="14" width="6" height="3" fill="#fef08a" />
          <rect x="29" y="14" width="2" height="2" fill="#ffffff" />

          {/* Right Tower */}
          <rect x="124" y="18" width="10" height="24" fill="#8b9bb4" />
          <rect x="124" y="18" width="2" height="24" fill="#5a6988" />
          <rect x="132" y="18" width="2" height="24" fill="#a8b8d0" />
          <rect x="125" y="13" width="8" height="5" fill="#475569" />
          <rect x="126" y="14" width="6" height="3" fill="#fef08a" />
          <rect x="127" y="14" width="2" height="2" fill="#ffffff" />
        </g>

        {/* Main Center Grandstand Roof & Upper Tier */}
        <g>
          <rect x="36" y="18" width="88" height="16" fill="#475569" />
          <rect x="44" y="16" width="72" height="3" fill="#64748b" />
          <rect x="54" y="14" width="52" height="2" fill="#94a3b8" />
          {/* Upper tier seating texture */}
          <rect x="38" y="20" width="84" height="6" fill="#8b9c7c" />
          <rect x="40" y="21" width="80" height="2" fill="#a3b594" />
          <rect x="42" y="23" width="76" height="2" fill="#708264" />
          {/* Roof Fascia */}
          <rect x="36" y="26" width="88" height="2" fill="#64748b" />
          <rect x="36" y="28" width="88" height="5" fill="#1e293b" />
          {/* Dark tier pillars */}
          <rect x="44" y="28" width="3" height="5" fill="#334155" />
          <rect x="60" y="28" width="3" height="5" fill="#334155" />
          <rect x="78" y="28" width="4" height="5" fill="#334155" />
          <rect x="97" y="28" width="3" height="5" fill="#334155" />
          <rect x="113" y="28" width="3" height="5" fill="#334155" />
        </g>

        {/* Center Lower Stadium Wall, Orange Terracotta Trim & Tunnel */}
        <g>
          <rect x="36" y="33" width="88" height="2" fill="#c25932" />
          <rect x="36" y="35" width="88" height="19" fill="#7c8f73" />
          {/* Blue side crowd sections inside center stand */}
          <rect x="38" y="37" width="14" height="16" fill="#2563eb" />
          <rect x="40" y="39" width="10" height="12" fill="#60a5fa" />
          <rect x="108" y="37" width="14" height="16" fill="#2563eb" />
          <rect x="110" y="39" width="10" height="12" fill="#60a5fa" />
          {/* Center Player Tunnel */}
          <rect x="70" y="39" width="20" height="15" fill="#1e293b" />
          <rect x="72" y="41" width="16" height="13" fill="#334155" />
        </g>

        {/* Terracotta Concourse Wings */}
        <polygon points="0,38 36,38 36,56 0,68" fill="#b85d38" />
        <polygon points="160,38 124,38 124,56 160,68" fill="#b85d38" />

        {/* Pixel Spectator Stands (Left & Right) */}
        {leftCrowd.map((p, idx) => (
          <rect key={`lc-${idx}`} x={p.x} y={p.y} width="2" height="2" fill={p.fill} />
        ))}
        {rightCrowd.map((p, idx) => (
          <rect key={`rc-${idx}`} x={p.x} y={p.y} width="2" height="2" fill={p.fill} />
        ))}

        {/* Dirt Track & Perimeter Apron Around Pitch */}
        <rect x="18" y="54" width="124" height="30" fill="#c28e54" />
        <rect x="24" y="54" width="112" height="2" fill="#fef08a" />

        {/* Checkered 8-Bit Green Football Pitch */}
        {pitchStripes.map((tile, idx) => (
          <rect key={`pt-${idx}`} x={tile.x} y={tile.y} width={tile.w} height={tile.h} fill={tile.fill} />
        ))}

        {/* Crisp White 8-Bit Pitch Lines */}
        <g fill="#ffffff">
          {/* Top & Bottom touchlines */}
          <rect x="26" y="58" width="108" height="1" />
          <rect x="26" y="80" width="108" height="1" />
          {/* Left & Right goal lines */}
          <rect x="26" y="58" width="1" height="23" />
          <rect x="133" y="58" width="1" height="23" />
          {/* Halfway line */}
          <rect x="80" y="58" width="1" height="23" />
          {/* Center box / pixel circle */}
          <rect x="75" y="66" width="11" height="1" />
          <rect x="75" y="72" width="11" height="1" />
          <rect x="74" y="67" width="1" height="5" />
          <rect x="86" y="67" width="1" height="5" />
          {/* Left & Right Penalty Boxes */}
          <rect x="27" y="63" width="10" height="1" />
          <rect x="27" y="75" width="10" height="1" />
          <rect x="37" y="63" width="1" height="13" />
          <rect x="123" y="63" width="10" height="1" />
          <rect x="123" y="75" width="10" height="1" />
          <rect x="122" y="63" width="1" height="13" />
        </g>

        {/* Lush 8-Bit Foreground Trees Framing Bottom Corners */}
        <g>
          {/* Left trees */}
          <rect x="0" y="72" width="38" height="18" fill="#14532d" />
          <rect x="0" y="68" width="22" height="14" fill="#166534" />
          <rect x="4" y="66" width="14" height="8" fill="#228b22" />
          <rect x="6" y="68" width="8" height="4" fill="#4ade80" />
          <rect x="18" y="74" width="18" height="12" fill="#15803d" />
          <rect x="22" y="72" width="12" height="6" fill="#22c55e" />
          <rect x="34" y="78" width="16" height="12" fill="#166534" />
          <rect x="38" y="76" width="10" height="5" fill="#4ade80" />

          {/* Right trees */}
          <rect x="122" y="72" width="38" height="18" fill="#14532d" />
          <rect x="138" y="68" width="22" height="14" fill="#166534" />
          <rect x="142" y="66" width="14" height="8" fill="#228b22" />
          <rect x="146" y="68" width="8" height="4" fill="#4ade80" />
          <rect x="124" y="74" width="18" height="12" fill="#15803d" />
          <rect x="126" y="72" width="12" height="6" fill="#22c55e" />
          <rect x="110" y="78" width="16" height="12" fill="#166534" />
          <rect x="112" y="76" width="10" height="5" fill="#4ade80" />

          {/* Bottom center pathway */}
          <rect x="62" y="84" width="36" height="6" fill="#1e3a2f" />
          <rect x="74" y="84" width="12" height="6" fill="#3b82f6" />
          <rect x="78" y="84" width="4" height="6" fill="#e2e8f0" />
        </g>
      </svg>

      {/* Contrast Scrim — light on main menu so bright 8-bit stadium pops, deeper during active Tetris */}
      <div
        className={
          dimmed
            ? 'absolute inset-0 bg-[#070d1f]/78'
            : 'absolute inset-0 bg-gradient-to-b from-[#070d1f]/45 via-[#070d1f]/25 to-[#070d1f]/70'
        }
      />
    </div>
  );
};
