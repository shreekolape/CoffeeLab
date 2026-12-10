/** Stylised SVG map: abstract streets, the river, and a pulsing ember pin on Lane 6. No external embed. */
export function MapArt() {
  const lanes = [
    { x: 150, label: 'LANE 5' },
    { x: 300, label: 'LANE 6' },
    { x: 450, label: 'LANE 7' },
  ]
  return (
    <svg viewBox="0 0 600 480" role="img" aria-labelledby="map-title map-desc" className="h-auto w-full">
      <title id="map-title">Map: KOVA Coffee Lab, Lane 6, Koregaon Park</title>
      <desc id="map-desc">Stylised street map. KOVA sits on Lane 6, a short walk off the Koregaon Park main road.</desc>
      <defs>
        <clipPath id="map-clip">
          <rect width="600" height="480" rx="28" />
        </clipPath>
        <pattern id="map-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="#F3E7D9" strokeOpacity="0.04" />
        </pattern>
        <radialGradient id="map-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FF6A2B" stopOpacity="0.35" />
          <stop offset="1" stopColor="#FF6A2B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g clipPath="url(#map-clip)">
        <rect width="600" height="480" fill="#1B1411" />
        <rect width="600" height="480" fill="url(#map-grid)" />

        {/* River */}
        <path d="M-20 70 C 120 30, 220 110, 360 60 S 560 20, 640 70" fill="none" stroke="#A6DCFF" strokeOpacity="0.14" strokeWidth="34" strokeLinecap="round" />
        <text x="470" y="40" className="fill-ice font-mono text-[10px]" letterSpacing="2" opacity="0.7">
          RIVER
        </text>

        {/* City blocks */}
        {[0, 1, 2, 3].map((col) =>
          [0, 1].map((row) => (
            <rect
              key={`${col}-${row}`}
              x={20 + col * 150 + 22}
              y={140 + row * 150 + 18}
              width="106"
              height={row === 0 ? 100 : 120}
              rx="10"
              fill="#F3E7D9"
              fillOpacity="0.035"
            />
          )),
        )}
        {/* Park */}
        <rect x="342" y="308" width="106" height="120" rx="10" fill="#7C8B5A" fillOpacity="0.16" />
        <text x="395" y="372" textAnchor="middle" className="fill-muted font-mono text-[9px]" letterSpacing="2">
          PARK
        </text>

        {/* Main road */}
        <path d="M0 140 H600" stroke="#F3E7D9" strokeOpacity="0.22" strokeWidth="16" />
        <path d="M0 140 H600" stroke="#1B1411" strokeWidth="1.5" strokeDasharray="10 12" />
        <text x="24" y="124" className="fill-crema font-mono text-[10px]" letterSpacing="2" opacity="0.75">
          KOREGAON PARK MAIN RD
        </text>

        {/* Lanes */}
        {lanes.map((l) => (
          <g key={l.x}>
            <path d={`M${l.x} 140 V480`} stroke="#F3E7D9" strokeOpacity={l.x === 300 ? 0.32 : 0.14} strokeWidth={l.x === 300 ? 10 : 7} />
            <text
              x={l.x + 12}
              y="460"
              className={`font-mono text-[9px] ${l.x === 300 ? 'fill-crema' : 'fill-muted'}`}
              letterSpacing="2"
            >
              {l.label}
            </text>
          </g>
        ))}
        <path d="M0 300 H600" stroke="#F3E7D9" strokeOpacity="0.1" strokeWidth="6" />

        {/* Walking route from the main road */}
        <path
          d="M300 140 V262"
          stroke="#FF6A2B"
          strokeWidth="2.5"
          strokeDasharray="6 7"
          strokeLinecap="round"
          style={{ animation: 'kova-dash 1.2s linear infinite' }}
        />

        {/* Pin */}
        <circle cx="300" cy="270" r="90" fill="url(#map-glow)" />
        <circle cx="300" cy="270" r="10" fill="#FF6A2B" className="svg-origin" style={{ animation: 'kova-pulse-ring 2s ease-out infinite' }} />
        <circle cx="300" cy="270" r="10" fill="#FF6A2B" className="svg-origin" style={{ animation: 'kova-pulse-ring 2s ease-out 1s infinite' }} />
        <circle cx="300" cy="270" r="9" fill="#FF6A2B" stroke="#0F0B09" strokeWidth="3" />

        {/* Label card */}
        <g transform="translate(320 214)">
          <rect width="200" height="50" rx="12" fill="#0F0B09" stroke="#F3E7D9" strokeOpacity="0.15" />
          <text x="16" y="22" className="fill-crema font-display text-[13px] font-bold">
            KOVA Coffee Lab
          </text>
          <text x="16" y="39" className="fill-muted font-mono text-[9px]" letterSpacing="1">
            LANE 6, KOREGAON PARK
          </text>
        </g>

        {/* Compass + scale */}
        <g transform="translate(548 200)">
          <circle r="18" fill="#0F0B09" stroke="#F3E7D9" strokeOpacity="0.15" />
          <path d="M0 -11 L5 4 L0 1 L-5 4 Z" fill="#FF6A2B" />
          <text y="-24" textAnchor="middle" className="fill-muted font-mono text-[9px]">
            N
          </text>
        </g>
        <g transform="translate(470 420)">
          <path d="M0 0 H80 M0 -5 V5 M80 -5 V5" stroke="#F3E7D9" strokeOpacity="0.4" />
          <text x="40" y="-9" textAnchor="middle" className="fill-muted font-mono text-[9px]">
            100 M
          </text>
        </g>
      </g>
      <rect x="0.5" y="0.5" width="599" height="479" rx="28" fill="none" stroke="#F3E7D9" strokeOpacity="0.1" />
    </svg>
  )
}
