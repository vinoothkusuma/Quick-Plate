import React from 'react';

interface LogoProps {
  variant?: 'default' | 'inverted' | 'compact';
  showWordmark?: boolean;
  className?: string;
}

/**
 * Original QuickPlate brand mark:
 * A clean circular ceramic plate cradling a dynamic diagonal fork,
 * propelled by two curved speed arcs in soft yellow.
 */
export function QuickPlateLogo({
  variant = 'default',
  showWordmark = true,
  className = '',
}: LogoProps) {
  const isInverted = variant === 'inverted';
  const tileBg = isInverted ? '#FFFFFF' : '#0F4C5C';
  const plateColor = isInverted ? '#0F4C5C' : '#FFFFFF';
  const forkColor = isInverted ? '#0F4C5C' : '#FFFFFF';
  const speedColor = '#F4D35E';
  const textColor = isInverted ? 'text-white' : 'text-[#0F4C5C]';
  const iconSize = variant === 'compact' ? 32 : 44;

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="2" y="2" width="44" height="44" rx="14" fill={tileBg} />
        {/* Trailing speed arcs */}
        <path
          d="M9 21.5C11.5 18 15 16 19 16"
          stroke={speedColor}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M8.5 28.5C11 26.2 14.2 25 17.5 25"
          stroke={speedColor}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {/* Clean plate arc */}
        <circle
          cx="28"
          cy="24"
          r="11.5"
          stroke={plateColor}
          strokeWidth="3"
          strokeDasharray="58 18"
          strokeLinecap="round"
          transform="rotate(-28 28 24)"
        />
        {/* Minimal angled fork */}
        <path
          d="M24.2 31.8L29.6 21.5M28.2 17L26.9 19.6C26.3 20.8 27 22.1 28.3 22.6L29.1 22.9C30.3 23.4 31.7 22.8 32.2 21.6L33.5 19M30.9 18L29.4 21"
          stroke={forkColor}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showWordmark && (
        <span
          className={`font-display font-extrabold tracking-tight leading-none whitespace-nowrap ${
            variant === 'compact' ? 'text-xl' : 'text-2xl'
          } ${textColor}`}
        >
          Quick<span className={isInverted ? 'text-[#F4D35E]' : 'text-[#1C6E82]'}>Plate</span>
        </span>
      )}
    </span>
  );
}
