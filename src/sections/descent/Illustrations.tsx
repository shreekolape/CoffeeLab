import { useId, type CSSProperties, type ReactNode } from 'react'
import type { ChapterArt } from '../../data/descent'

const anim = (name: string, dur: number, delay = 0, extra = 'linear infinite'): CSSProperties => ({
  animation: `${name} ${dur}s ${extra}`,
  animationDelay: `${delay}s`,
})

/** Deterministic pseudo-random for stable layouts. */
const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453
  return x - Math.floor(x)
}

function Frame({ children, label }: { children: ReactNode; label: string }) {
  const clip = `frame-${useId().replace(/:/g, '')}`
  return (
    <svg viewBox="0 0 320 320" role="img" aria-label={label} className="h-auto w-full">
      <defs>
        <clipPath id={clip}>
          <rect width="320" height="320" rx="28" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>{children}</g>
      <rect x="0.5" y="0.5" width="319" height="319" rx="28" fill="none" stroke="#F3E7D9" strokeOpacity="0.1" />
    </svg>
  )
}

function Cherry() {
  const cherries = [
    [138, 142, 15, 0],
    [162, 150, 16, 1],
    [150, 168, 14, 0],
    [176, 128, 13, 1],
    [126, 162, 12, 2],
    [190, 156, 12, 0],
  ]
  return (
    <Frame label="Ripe coffee cherries on a branch above mountain ridges">
      <defs>
        <linearGradient id="ill-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#16232B" />
          <stop offset="1" stopColor="#0F0B09" />
        </linearGradient>
        <radialGradient id="ill-cherry" cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#FF9466" />
          <stop offset="0.5" stopColor="#D63B1F" />
          <stop offset="1" stopColor="#6E160B" />
        </radialGradient>
      </defs>
      <rect width="320" height="320" rx="28" fill="url(#ill-sky)" />
      <path d="M0 236 L58 176 L98 204 L160 118 L214 184 L252 156 L320 214 V320 H0Z" fill="#A6DCFF" opacity="0.07" />
      <path d="M0 268 L54 230 L122 258 L192 210 L262 250 L320 232 V320 H0Z" fill="#A6DCFF" opacity="0.1" />
      <circle cx="160" cy="118" r="3" fill="#A6DCFF" />
      <text x="28" y="300" className="fill-ice font-mono text-[10px]" letterSpacing="1.5">
        PEAK · 1,800 M
      </text>
      <g className="svg-origin" style={{ ...anim('kova-sway', 6, 0, 'ease-in-out infinite'), transformOrigin: '20px 70px' }}>
        <path d="M-10 62 C 70 84, 150 104, 330 58" stroke="#6B4A33" strokeWidth="5" fill="none" strokeLinecap="round" />
        {[
          [70, 78, -20],
          [112, 90, 25],
          [222, 92, -30],
          [262, 74, 18],
          [196, 104, 40],
        ].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx="22" ry="8" fill="#4E5A37" opacity="0.9" transform={`rotate(${r} ${x} ${y})`} />
        ))}
        {cherries.map(([x, y, r], i) => (
          <g key={i}>
            <path d={`M${x} ${y - r} Q ${x + 4} ${y - r - 14} ${158 + (i % 3) * 6} 104`} stroke="#4E5A37" strokeWidth="1.6" fill="none" />
            <circle cx={x} cy={y} r={r} fill="url(#ill-cherry)" />
            <circle cx={x - r * 0.35} cy={y - r * 0.4} r={r * 0.22} fill="#FFD3BE" opacity="0.55" />
          </g>
        ))}
      </g>
    </Frame>
  )
}

function SunDried() {
  const beans = Array.from({ length: 46 }, (_, i) => {
    const u = rnd(i, 1)
    const v = rnd(i, 2)
    const y = 196 + v * 40
    const spread = 118 + (y - 196) * 0.5
    return { x: 160 + (u * 2 - 1) * spread, y, r: rnd(i, 3) * 180, c: ['#8C5A3A', '#A56E47', '#6E4329'][i % 3] }
  })
  return (
    <Frame label="Coffee beans drying on a raised bed under the sun">
      <defs>
        <radialGradient id="ill-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFC27D" />
          <stop offset="0.6" stopColor="#FF8A3D" />
          <stop offset="1" stopColor="#FF6A2B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ill-day" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1E1A16" />
          <stop offset="1" stopColor="#0F0B09" />
        </linearGradient>
      </defs>
      <rect width="320" height="320" rx="28" fill="url(#ill-day)" />
      <circle cx="240" cy="78" r="60" fill="url(#ill-sun)" opacity="0.45" />
      <g className="svg-origin" style={anim('kova-spin', 40)}>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2
          return <line key={i} x1={240 + Math.cos(a) * 34} y1={78 + Math.sin(a) * 34} x2={240 + Math.cos(a) * 46} y2={78 + Math.sin(a) * 46} stroke="#FFB36B" strokeWidth="2.5" strokeLinecap="round" />
        })}
      </g>
      <circle cx="240" cy="78" r="24" fill="#FFB36B" />
      {/* Raised bed */}
      <path d="M44 190 H276 L300 242 H20 Z" fill="#2A1C14" stroke="#F3E7D9" strokeOpacity="0.18" />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1={44 + i * 29} y1="190" x2={20 + i * 35} y2="242" stroke="#F3E7D9" strokeOpacity="0.07" />
      ))}
      <rect x="20" y="242" width="280" height="6" fill="#3A281D" />
      {[34, 150, 286].map((x) => (
        <rect key={x} x={x - 3} y="248" width="6" height="40" fill="#3A281D" />
      ))}
      {beans.map((b, i) => (
        <ellipse key={i} cx={b.x} cy={b.y} rx="5.5" ry="3.6" fill={b.c} transform={`rotate(${b.r} ${b.x} ${b.y})`} />
      ))}
      <text x="28" y="40" className="fill-ice font-mono text-[10px]" letterSpacing="1.5">
        DAY 01 → 21
      </text>
    </Frame>
  )
}

function Roast() {
  return (
    <Frame label="Beans tumbling in a roasting drum at 212 degrees">
      <rect width="320" height="320" rx="28" fill="#140F0C" />
      <circle cx="160" cy="140" r="104" fill="none" stroke="#F3E7D9" strokeOpacity="0.08" strokeWidth="10" />
      <circle cx="160" cy="140" r="92" fill="#1F1712" stroke="#F3E7D9" strokeOpacity="0.22" strokeWidth="2" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2
        return <circle key={i} cx={160 + Math.cos(a) * 104} cy={140 + Math.sin(a) * 104} r="2.5" fill="#F3E7D9" opacity="0.3" />
      })}
      <g className="svg-origin" style={anim('kova-spin', 7)}>
        {Array.from({ length: 30 }, (_, i) => {
          const a = rnd(i, 4) * Math.PI * 2
          const r = 26 + rnd(i, 5) * 54
          const x = 160 + Math.cos(a) * r
          const y = 140 + Math.sin(a) * r
          return <ellipse key={i} cx={x} cy={y} rx="7" ry="4.6" fill={i % 2 ? '#4A2817' : '#2E180E'} transform={`rotate(${rnd(i, 6) * 180} ${x} ${y})`} />
        })}
      </g>
      <circle cx="160" cy="140" r="10" fill="#F3E7D9" opacity="0.25" />
      {[112, 136, 160, 184, 208].map((x, i) => (
        <path
          key={x}
          d={`M${x - 9} 268 Q ${x} 236 ${x + 9} 268 Z`}
          fill={i % 2 ? '#FFB36B' : '#FF6A2B'}
          className="svg-origin"
          style={{ ...anim('kova-flicker', 0.9 + i * 0.13, i * 0.1, 'ease-in-out infinite'), transformOrigin: 'bottom' }}
        />
      ))}
      <rect x="96" y="268" width="128" height="4" rx="2" fill="#F3E7D9" opacity="0.15" />
      <text x="28" y="300" className="fill-ember font-mono text-[11px]" letterSpacing="1.5">
        212°C
      </text>
      <text x="292" y="300" textAnchor="end" className="fill-ice font-mono text-[10px]" letterSpacing="1.5">
        11:00 MIN
      </text>
    </Frame>
  )
}

function Grind() {
  return (
    <Frame label="Burrs grinding beans into 400 micron particles">
      <rect width="320" height="320" rx="28" fill="#120E0C" />
      <g className="svg-origin" style={anim('kova-spin', 14)}>
        <circle cx="160" cy="124" r="86" fill="none" stroke="#F3E7D9" strokeOpacity="0.32" strokeWidth="16" strokeDasharray="5 7" />
      </g>
      <g className="svg-origin" style={anim('kova-spin-rev', 9)}>
        <circle cx="160" cy="124" r="60" fill="none" stroke="#FF6A2B" strokeOpacity="0.65" strokeWidth="10" strokeDasharray="4 6" />
      </g>
      <circle cx="160" cy="124" r="40" fill="#1E1611" stroke="#F3E7D9" strokeOpacity="0.15" />
      <circle cx="160" cy="124" r="6" fill="#F3E7D9" opacity="0.4" />
      {Array.from({ length: 24 }, (_, i) => (
        <circle
          key={i}
          cx={128 + rnd(i, 7) * 64}
          cy={222}
          r={1.2 + rnd(i, 8) * 1.6}
          fill={i % 3 ? '#8A5A3C' : '#B07A50'}
          style={anim('kova-fall', 1.6 + rnd(i, 9) * 1.4, rnd(i, 10) * 2)}
        />
      ))}
      <path d="M244 250 V262 M244 256 H272 M272 250 V262" stroke="#A6DCFF" strokeOpacity="0.7" />
      <text x="258" y="282" textAnchor="middle" className="fill-ice font-mono text-[10px]" letterSpacing="1">
        400 µm
      </text>
    </Frame>
  )
}

function Cup() {
  return (
    <Frame label="A cup of coffee seen from above, steaming at 93 degrees">
      <defs>
        <radialGradient id="ill-coffee" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#B07A50" />
          <stop offset="0.55" stopColor="#7A4528" />
          <stop offset="1" stopColor="#2E170B" />
        </radialGradient>
        <radialGradient id="ill-warm" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FF6A2B" stopOpacity="0.35" />
          <stop offset="1" stopColor="#FF6A2B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="320" height="320" rx="28" fill="#1A110B" />
      <circle cx="160" cy="168" r="150" fill="url(#ill-warm)" />
      <circle cx="160" cy="168" r="112" fill="#2A201B" stroke="#F3E7D9" strokeOpacity="0.14" />
      <rect x="236" y="154" width="54" height="28" rx="14" fill="#E9DCCB" />
      <circle cx="160" cy="168" r="80" fill="#F3E7D9" />
      <circle cx="160" cy="168" r="66" fill="url(#ill-coffee)" />
      <path d="M160 200 C 118 176 126 138 148 140 C 156 141 160 148 160 154 C 160 148 164 141 172 140 C 194 138 202 176 160 200 Z" fill="#EBD7BF" opacity="0.92" />
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M${140 + i * 20} 92 c -10 -14 10 -24 0 -38 c -10 -14 10 -24 0 -38`}
          stroke="#F3E7D9"
          strokeOpacity="0.6"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
          strokeDasharray="30 90"
          style={anim('kova-steam', 2.6, i * 0.7)}
        />
      ))}
      <text x="28" y="300" className="fill-ember font-mono text-[11px]" letterSpacing="1.5">
        93°C
      </text>
      <text x="292" y="300" textAnchor="end" className="fill-ice font-mono text-[10px]" letterSpacing="1.5">
        ALT 0 M
      </text>
    </Frame>
  )
}

export function ChapterIllustration({ art }: { art: ChapterArt }) {
  switch (art) {
    case 'cherry':
      return <Cherry />
    case 'dry':
      return <SunDried />
    case 'roast':
      return <Roast />
    case 'grind':
      return <Grind />
    case 'cup':
      return <Cup />
  }
}
