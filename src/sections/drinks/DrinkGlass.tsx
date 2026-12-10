import { forwardRef } from 'react'
import type { Drink } from '../../data/drinks'

const CX = 82
const BOTTOM = 252
const LABEL_X = 160

type Props = { drink: Drink }

/**
 * A drink drawn to scale: each layer's height is its ml share of the glass.
 * The forwarded ref is the liquid group (animated on hover).
 */
export const DrinkGlass = forwardRef<SVGGElement, Props>(function DrinkGlass({ drink }, liquidRef) {
  const { glass, layers, extras = [] } = drink
  const topY = BOTTOM - glass.height
  const halfAt = (y: number) => {
    const t = (BOTTOM - y) / glass.height
    return (glass.bottom + (glass.top - glass.bottom) * t) / 2
  }
  const interior = `M${CX - glass.top / 2} ${topY} L${CX + glass.top / 2} ${topY} L${CX + glass.bottom / 2} ${BOTTOM} L${CX - glass.bottom / 2} ${BOTTOM} Z`

  let acc = 0
  const stack = layers.map((l) => {
    const h = (l.ml / glass.capacity) * glass.height
    const y = BOTTOM - acc - h
    acc += h
    return { ...l, y, h }
  })
  const liquidTop = BOTTOM - acc
  const clipId = `glass-clip-${drink.id}`
  const shadeId = `glass-shade-${drink.id}`
  const hasIce = extras.includes('ice')
  const hasBubbles = extras.includes('bubbles')
  const hasOrange = extras.includes('orange')

  const description = `${drink.name}: ${layers.map((l) => `${l.name.toLowerCase()} ${l.ml} ml`).join(', ')}${hasIce ? ', ice' : ''}${hasOrange ? ', orange peel' : ''}.`

  return (
    <svg viewBox="0 0 240 280" role="img" aria-label={description} className="h-full w-full overflow-visible">
      <defs>
        <clipPath id={clipId}>
          <path d={interior} />
        </clipPath>
        <linearGradient id={shadeId} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.35" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id={`bleed-${drink.id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#6A3216" stopOpacity="0.85" />
          <stop offset="0.45" stopColor="#8A4A22" stopOpacity="0.35" />
          <stop offset="1" stopColor="#8A4A22" stopOpacity="0" />
        </linearGradient>
      </defs>

      <path d={interior} fill="#F3E7D9" fillOpacity="0.035" />

      <g clipPath={`url(#${clipId})`}>
        <g ref={liquidRef} data-liquid>
          {stack.map((l, i) => (
            <rect key={i} x={CX - 80} y={l.y} width="160" height={l.h + 0.6} fill={l.color} opacity={l.opacity ?? 1} />
          ))}
          {/* soft blend line between layers */}
          {stack.slice(1).map((l, i) => (
            <rect key={`b${i}`} x={CX - 80} y={l.y + l.h - 3} width="160" height="6" fill={l.color} opacity="0.35" />
          ))}
          {/* espresso clouding down into the tonic */}
          {stack.map((l, i) =>
            i > 0 && stack[i - 1].kind === 'tonic' ? (
              <rect key={`bleed${i}`} x={CX - 80} y={l.y + l.h} width="160" height="70" fill={`url(#bleed-${drink.id})`} />
            ) : null,
          )}
          {/* surface highlight */}
          <rect x={CX - 80} y={liquidTop} width="160" height="2.5" fill="#fff" opacity="0.22" />

          {hasBubbles &&
            Array.from({ length: 14 }, (_, i) => (
              <circle
                key={i}
                cx={CX - 34 + ((i * 37) % 68)}
                cy={BOTTOM - 6 - ((i * 13) % 40)}
                r={1 + (i % 3) * 0.6}
                fill="#fff"
                opacity="0.55"
                style={{ animation: `kova-rise ${2.4 + (i % 5) * 0.5}s linear infinite`, animationDelay: `${(i % 7) * 0.4}s` }}
              />
            ))}

          {hasIce && (
            <g data-ice>
              {[
                [CX - 34, liquidTop - 8, 34, 12],
                [CX + 4, liquidTop + 12, 32, -16],
                [CX - 20, liquidTop + 40, 30, 28],
                [CX + 6, liquidTop + 66, 26, -8],
              ].map(([x, y, s, r], i) => (
                <rect
                  key={i}
                  x={x}
                  y={y}
                  width={s}
                  height={s}
                  rx="5"
                  fill="#DDF1FF"
                  fillOpacity="0.18"
                  stroke="#F3FAFF"
                  strokeOpacity="0.45"
                  transform={`rotate(${r} ${x + s / 2} ${y + s / 2})`}
                />
              ))}
            </g>
          )}
        </g>
        <rect x={CX - 80} y={topY} width="160" height={glass.height} fill={`url(#${shadeId})`} />
      </g>

      {/* Glass walls + base */}
      <path
        d={`M${CX - glass.top / 2 - 3} ${topY - 4} L${CX - glass.bottom / 2 - 3} ${BOTTOM + 6} L${CX + glass.bottom / 2 + 3} ${BOTTOM + 6} L${CX + glass.top / 2 + 3} ${topY - 4}`}
        fill="none"
        stroke="#F3E7D9"
        strokeOpacity="0.5"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <rect x={CX - glass.bottom / 2 - 3} y={BOTTOM} width={glass.bottom + 6} height="6" fill="#F3E7D9" opacity="0.14" />
      <line
        x1={CX - glass.top / 2 + 8}
        y1={topY + 10}
        x2={CX - glass.bottom / 2 + 8}
        y2={BOTTOM - 14}
        stroke="#fff"
        strokeOpacity="0.16"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {hasOrange && (
        <path
          d={`M${CX + glass.top / 2 - 22} ${topY + 2} q 14 -26 40 -12 q -16 1 -26 18 z`}
          fill="#FF6A2B"
          stroke="#FFB36B"
          strokeWidth="1"
        />
      )}

      {/* ml labels with leader lines */}
      <g className="font-mono" aria-hidden="true">
        {stack.map((l, i) => {
          const y = l.y + l.h / 2
          return (
            <g key={i}>
              <line x1={CX + halfAt(y) + 6} y1={y} x2={LABEL_X - 4} y2={y} stroke="#F3E7D9" strokeOpacity="0.35" strokeDasharray="2 3" />
              <circle cx={CX + halfAt(y) + 6} cy={y} r="1.8" fill="#FF6A2B" />
              <text x={LABEL_X} y={y - 1} className="fill-crema text-[12px] font-medium">
                {l.ml} ml
              </text>
              <text x={LABEL_X} y={y + 12} className="fill-muted text-[8px]" letterSpacing="0.4">
                {l.name.toUpperCase()}
              </text>
            </g>
          )
        })}
        {hasIce && (
          <g>
            <line x1={CX + halfAt(liquidTop + 4) + 6} y1={liquidTop + 4} x2={LABEL_X - 4} y2={liquidTop + 4} stroke="#A6DCFF" strokeOpacity="0.45" strokeDasharray="2 3" />
            <text x={LABEL_X} y={liquidTop + 8} className="fill-ice text-[9px]" letterSpacing="0.8">
              ICE
            </text>
          </g>
        )}
        {hasOrange && (
          <text x={LABEL_X} y={topY - 8} className="fill-ember text-[9px]" letterSpacing="0.8">
            ORANGE PEEL
          </text>
        )}
      </g>
    </svg>
  )
})
