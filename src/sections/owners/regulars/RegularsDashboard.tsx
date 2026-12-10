import { useId } from 'react'
import { regulars } from '../../../data/owners'

const d = regulars.dashboard
export const fmtCount = (n: number, prefix = '', suffix = '') => `${prefix}${Math.round(n).toLocaleString('en-IN')}${suffix}`

/* Sparkline geometry (viewBox 300 × 96). One series, so no legend: the label names it. */
const W = 300
const H = 96
const PAD_X = 10
const TOP = 14
const BOTTOM = 80
const maxV = Math.max(...d.spark.values) * 1.15
const pts = d.spark.values.map((v, i) => ({
  x: PAD_X + (i * (W - PAD_X * 2)) / (d.spark.values.length - 1),
  y: BOTTOM - (v / maxV) * (BOTTOM - TOP),
}))
const linePath = pts.reduce((acc, p, i) => {
  if (i === 0) return `M${p.x} ${p.y}`
  const prev = pts[i - 1]
  const mx = (prev.x + p.x) / 2
  return `${acc} C${mx} ${prev.y} ${mx} ${p.y} ${p.x} ${p.y}`
}, '')
const areaPath = `${linePath} L${pts[pts.length - 1].x} ${BOTTOM} L${pts[0].x} ${BOTTOM} Z`
const last = pts[pts.length - 1]
const rate = Math.round((d.funnel.back / d.funnel.sent) * 100)

/** The owner's view: regulars won back this month. Same card style as the Phase 3 board. */
export function RegularsDashboard() {
  const clipId = `spark-${useId().replace(/:/g, '')}`
  return (
    <div
      role="img"
      aria-label={d.ariaLabel}
      className="relative w-full rounded-[1.75rem] border border-crema/15 bg-[#120D0B] p-4 shadow-[0_40px_120px_-30px_rgb(255_106_43/0.3)] sm:p-6"
    >
      <span className="absolute -top-3 right-5 z-10 rounded-full border border-ice/30 bg-espresso px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ice">
        {d.sample}
      </span>
      <div aria-hidden="true">
        <div className="mb-5 flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-crema">
            <span className="relative flex h-2 w-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-ember opacity-60" />
              <span className="relative h-2 w-2 rounded-full bg-ember" />
            </span>
            {d.title}
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">{d.period}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {d.tiles.map((t) => (
            <div key={t.label} className="rounded-2xl border border-crema/10 bg-roast p-4 sm:p-5">
              <p
                data-count={t.value}
                data-prefix={t.prefix}
                data-final={fmtCount(t.value, t.prefix)}
                className="font-display text-[clamp(1.75rem,1rem+2.6vw,3rem)] font-extrabold leading-none tracking-[-0.03em] text-crema tabular-nums"
              >
                {fmtCount(t.value, t.prefix)}
              </p>
              <p className="mt-3 text-[12.5px] leading-snug text-crema/75">{t.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-3 rounded-2xl border border-crema/10 bg-roast p-4 sm:p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">{d.spark.label}</p>
          {/* Fixed-height plot: the SVG stretches to the card, strokes stay 2px; markers are HTML so they never distort. */}
          <div className="relative mt-3 h-24">
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
              <defs>
                <clipPath id={clipId}>
                  <rect data-spark-clip x={-10} y={-10} width={W + 20} height={H + 20} />
                </clipPath>
              </defs>
              <line x1={PAD_X} x2={W - PAD_X} y1={BOTTOM} y2={BOTTOM} stroke="#F3E7D9" strokeOpacity="0.12" vectorEffect="non-scaling-stroke" />
              <g clipPath={`url(#${clipId})`}>
                <path data-spark-area d={areaPath} fill="#FF6A2B" fillOpacity="0.12" />
                <path d={linePath} fill="none" stroke="#FF6A2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              </g>
            </svg>
            {pts.slice(0, -1).map((p, i) => (
              <span
                key={i}
                data-spark-dot
                className="absolute h-[5px] w-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember"
                style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` }}
              />
            ))}
            <span data-spark-end className="absolute" style={{ left: `${(last.x / W) * 100}%`, top: `${(last.y / H) * 100}%` }}>
              <span className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember ring-2 ring-roast" />
              <span className="absolute bottom-2 right-2 font-mono text-[11px] font-medium text-crema">{d.spark.values[d.spark.values.length - 1]}</span>
            </span>
          </div>
          <div className="mt-1 flex justify-between font-mono text-[10px] text-muted">
            {d.spark.weeks.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
        </div>

        <div className="mt-3 rounded-2xl border border-crema/10 bg-roast p-4 sm:p-5">
          <p className="text-[13px] text-crema/85">
            {d.funnel.sentLabel}:{' '}
            <b data-count={d.funnel.sent} data-final={fmtCount(d.funnel.sent)} className="font-semibold text-crema tabular-nums">
              {fmtCount(d.funnel.sent)}
            </b>
            <span className="mx-2 text-muted">·</span>
            {d.funnel.backLabel}:{' '}
            <b data-count={d.funnel.back} data-final={fmtCount(d.funnel.back)} className="font-semibold text-crema tabular-nums">
              {fmtCount(d.funnel.back)}
            </b>{' '}
            <span className="text-crema/75">
              (<span data-count={rate} data-suffix="%" data-final={fmtCount(rate, '', '%')} className="tabular-nums">{fmtCount(rate, '', '%')}</span>)
            </span>
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-crema/10">
            <div data-funnel-bar className="h-full origin-left rounded-full bg-ember" style={{ width: `${rate}%` }} />
          </div>
        </div>

        <p data-activity className="mt-4 flex items-center gap-2 text-[12.5px] text-crema/85">
          <span className="h-1.5 w-1.5 rounded-full bg-ember" />
          {d.activity}
        </p>
      </div>
    </div>
  )
}
