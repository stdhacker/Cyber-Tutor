import { useId } from 'react';

interface StdHackerLogoProps {
  className?: string;
}

export function StdHackerLogo({ className = 'h-9 w-9' }: StdHackerLogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `std-bg-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      fill="none"
      className={className}
      aria-label="STD Logo"
    >
      <defs>
        <linearGradient id={bgId} x1="16" y1="12" x2="240" y2="244" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#141418" />
          <stop offset="100%" stopColor="#070709" />
        </linearGradient>
      </defs>

      <rect x="8" y="8" width="240" height="240" rx="54" fill={`url(#${bgId})`} />
      <rect
        x="11"
        y="11"
        width="234"
        height="234"
        rx="51"
        stroke="#ffffff"
        strokeOpacity="0.22"
        strokeWidth="3.5"
      />
      <line
        x1="44"
        y1="62"
        x2="212"
        y2="62"
        stroke="#ffffff"
        strokeOpacity="0.16"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* S */}
      <path
        d="M79 88H60C54 88 51 91 51 97V113C51 119 54 122 60 122H72C78 122 81 125 81 131V149C81 155 78 158 72 158H51"
        stroke="#ffffff"
        strokeWidth="14"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* T */}
      <path
        d="M109 88H143M126 88V158"
        stroke="#ffffff"
        strokeWidth="14"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* D */}
      <path
        d="M171 88V158H187C199 158 205 151 205 138V108C205 95 199 88 187 88H171Z"
        stroke="#ffffff"
        strokeWidth="14"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Precision rule */}
      <line x1="44" y1="186" x2="170" y2="186" stroke="#71717a" strokeWidth="7" strokeLinecap="round" />
      <line x1="184" y1="186" x2="212" y2="186" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}
