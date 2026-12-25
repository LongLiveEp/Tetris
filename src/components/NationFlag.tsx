import React from 'react';
import { TeamInfo } from '../data/tournamentData';

interface NationFlagProps {
  team: Pick<TeamInfo, 'code' | 'name' | 'colors'>;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<NationFlagProps['size']>, string> = {
  sm: 'w-6 h-4',
  md: 'w-8 h-5',
  lg: 'w-12 h-8',
  xl: 'w-16 h-11',
};

export const NationFlag: React.FC<NationFlagProps> = ({ team, size = 'md', className = '' }) => {
  const dim = SIZE_CLASSES[size];
  const baseClass = `${dim} rounded-none overflow-hidden shrink-0 border-2 border-black shadow-[2px_2px_0_#000] inline-block align-middle pixelated ${className}`;

  if (team.code === 'ESP') {
    return (
      <svg viewBox="0 0 36 24" className={baseClass} aria-label={`${team.name} flag`} role="img">
        <rect width="36" height="6" y="0" fill="#C60B1E" />
        <rect width="36" height="12" y="6" fill="#FFC400" />
        <rect width="36" height="6" y="18" fill="#C60B1E" />
        <g transform="translate(8.5 8.5)">
          <rect x="0.8" y="1.4" width="4.4" height="4.8" rx="1.6" fill="#AD1519" stroke="#991B1B" strokeWidth="0.4" />
          <rect x="2.2" y="0" width="1.6" height="1.4" rx="0.4" fill="#D97706" />
          <rect x="0" y="1.8" width="0.7" height="4.2" fill="#E5E7EB" />
          <rect x="5.3" y="1.8" width="0.7" height="4.2" fill="#E5E7EB" />
          <circle cx="3" cy="3.8" r="0.9" fill="#1D4ED8" />
        </g>
      </svg>
    );
  }

  if (team.code === 'CPV') {
    return (
      <svg viewBox="0 0 36 24" className={baseClass} aria-label={`${team.name} flag`} role="img">
        <rect width="36" height="24" fill="#003893" />
        <rect width="36" height="5.5" y="12" fill="#FFFFFF" />
        <rect width="36" height="2.4" y="13.55" fill="#CF2027" />
        <circle cx="13.5" cy="14.75" r="4.3" fill="none" stroke="#F7D116" strokeWidth="1.2" strokeDasharray="1.2 1.5" />
      </svg>
    );
  }

  if (team.code === 'KSA') {
    return (
      <svg viewBox="0 0 36 24" className={baseClass} aria-label={`${team.name} flag`} role="img">
        <rect width="36" height="24" fill="#006C35" />
        <path
          d="M9 9.5h18M11 11.8h14M10 15.8h15.5l1.2-0.7"
          stroke="#FFFFFF"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
        <rect x="25" y="14.4" width="1.6" height="2.6" rx="0.4" fill="#FFFFFF" />
      </svg>
    );
  }

  if (team.code === 'URU') {
    return (
      <svg viewBox="0 0 36 24" className={baseClass} aria-label={`${team.name} flag`} role="img">
        <rect width="36" height="24" fill="#FFFFFF" />
        <rect width="36" height="2.7" y="2.7" fill="#0038A8" />
        <rect width="36" height="2.7" y="8.1" fill="#0038A8" />
        <rect width="36" height="2.7" y="13.5" fill="#0038A8" />
        <rect width="36" height="2.7" y="18.9" fill="#0038A8" />
        <rect width="14" height="12.5" x="0" y="0" fill="#FFFFFF" />
        <circle cx="7" cy="6.25" r="3" fill="#FCD116" stroke="#B45309" strokeWidth="0.5" />
      </svg>
    );
  }

  const [c1, c2, c3] = team.colors;

  // Vertical tricolors for well-known football nations
  const verticalCodes = new Set(['MEX', 'CAN', 'FRA', 'BEL', 'CIV', 'SEN', 'POR']);
  if (verticalCodes.has(team.code)) {
    return (
      <svg viewBox="0 0 36 24" className={baseClass} aria-label={`${team.name} flag`} role="img">
        <rect width="12" height="24" x="0" fill={c1} />
        <rect width="12" height="24" x="12" fill={c2} />
        <rect width="12" height="24" x="24" fill={c3} />
      </svg>
    );
  }

  // Circle-centered flags (Japan, South Korea, Brazil)
  if (team.code === 'JPN' || team.code === 'KOR') {
    return (
      <svg viewBox="0 0 36 24" className={baseClass} aria-label={`${team.name} flag`} role="img">
        <rect width="36" height="24" fill="#FFFFFF" />
        <circle cx="18" cy="12" r="5.5" fill="#BC002D" />
      </svg>
    );
  }

  if (team.code === 'BRA') {
    return (
      <svg viewBox="0 0 36 24" className={baseClass} aria-label={`${team.name} flag`} role="img">
        <rect width="36" height="24" fill="#009C3B" />
        <polygon points="18,3 32,12 18,21 4,12" fill="#FFDF00" />
        <circle cx="18" cy="12" r="4.5" fill="#002776" />
      </svg>
    );
  }

  if (team.code === 'ENG' || team.code === 'SUI') {
    const isSui = team.code === 'SUI';
    return (
      <svg viewBox="0 0 36 24" className={baseClass} aria-label={`${team.name} flag`} role="img">
        <rect width="36" height="24" fill={isSui ? '#D52B1E' : '#FFFFFF'} />
        <rect x={isSui ? 15.5 : 15} y={isSui ? 4 : 0} width={isSui ? 5 : 6} height={isSui ? 16 : 24} fill={isSui ? '#FFFFFF' : '#CF142B'} />
        <rect x={isSui ? 10 : 0} y={isSui ? 9.5 : 9} width={isSui ? 16 : 36} height={isSui ? 5 : 6} fill={isSui ? '#FFFFFF' : '#CF142B'} />
      </svg>
    );
  }

  if (team.code === 'USA') {
    return (
      <svg viewBox="0 0 36 24" className={baseClass} aria-label={`${team.name} flag`} role="img">
        <rect width="36" height="24" fill="#FFFFFF" />
        <rect width="36" height="3.2" y="0" fill="#B22234" />
        <rect width="36" height="3.2" y="6.4" fill="#B22234" />
        <rect width="36" height="3.2" y="12.8" fill="#B22234" />
        <rect width="36" height="3.2" y="19.2" fill="#B22234" />
        <rect width="15" height="12.8" x="0" y="0" fill="#3C3B6E" />
      </svg>
    );
  }

  // Default horizontal tricolor
  return (
    <svg viewBox="0 0 36 24" className={baseClass} aria-label={`${team.name} flag`} role="img">
      <rect width="36" height="8" y="0" fill={c1} />
      <rect width="36" height="8" y="8" fill={c2} />
      <rect width="36" height="8" y="16" fill={c3} />
    </svg>
  );
};
