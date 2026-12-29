interface StdHackerLogoProps {
  className?: string;
}

export function StdHackerLogo({ className = 'h-9 w-9' }: StdHackerLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      fill="none"
      className={className}
      aria-label="StdHacker Architectural Monogram Logo"
    >
      {/* Chamfered Octagonal Crest */}
      <path
        d="M44 12H212L244 44V212L212 244H44L12 212V44L44 12Z"
        fill="#0d1117"
        stroke="#2c333d"
        strokeWidth="6"
      />
      {/* Top Precision Accent Rule */}
      <path d="M48 34H92" stroke="#3b82f6" strokeWidth="8" strokeLinecap="square" />

      {/* Geometric S */}
      <path
        d="M84 92H56C50 92 46 96 46 102V118C46 124 50 128 56 128H74C80 128 84 132 84 138V154C84 160 80 164 74 164H46"
        stroke="#f0f6fc"
        strokeWidth="15"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Architectural T */}
      <path
        d="M104 92H152M128 92V164"
        stroke="#f0f6fc"
        strokeWidth="15"
        strokeLinecap="square"
      />
      {/* Architectural D */}
      <path
        d="M172 92V164H190C202 164 210 156 210 144V112C210 100 202 92 190 92H172Z"
        stroke="#f0f6fc"
        strokeWidth="15"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />

      {/* Bottom Telemetry Bar */}
      <path d="M46 196H164" stroke="#6e7681" strokeWidth="6" strokeLinecap="square" />
      <rect x="180" y="189" width="30" height="14" rx="2" fill="#3b82f6" />
    </svg>
  );
}
