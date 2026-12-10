import type { ReactNode } from 'react'
import { regulars } from '../../../data/owners'

const c = regulars.chat
const pct = (c.progress.altitude / c.progress.summit) * 100

/** One revealable chat row. The wrapper's height is what GSAP animates. */
function Step({ children }: { children: ReactNode }) {
  return (
    <div data-chat-step className="overflow-hidden">
      <div className="pt-2">{children}</div>
    </div>
  )
}

function Bubble({ out, time, children }: { out?: boolean; time?: string; children: ReactNode }) {
  return (
    <div
      className={`max-w-[86%] rounded-2xl px-3.5 pb-1.5 pt-2.5 text-[13px] leading-snug text-crema ${
        out ? 'ml-auto rounded-br-md bg-[#1F4D3E]' : 'mr-auto rounded-bl-md bg-[#2A211C]'
      }`}
    >
      {children}
      {time && (
        <span className="mt-1 flex items-center justify-end gap-1 font-mono text-[9.5px] text-crema/60">
          {time}
          {out && <span className="text-ice">✓✓</span>}
        </span>
      )}
    </div>
  )
}

/** The altitude progress card KOVA sends: a mini altimeter with an ember marker at 1,200 m. */
function ProgressCard() {
  const p = c.progress
  return (
    <div className="flex min-w-[210px] items-stretch gap-4 py-1">
      <div className="relative w-2 rounded-full bg-crema/10" style={{ height: 88 }}>
        <span className="absolute -top-1 left-1/2 h-px w-4 -translate-x-1/2 bg-crema/40" />
        <span data-alt-fill className="absolute inset-x-0 bottom-0 rounded-full bg-ember" style={{ height: `${pct}%` }} />
        <span
          data-alt-marker
          className="absolute left-1/2 h-3.5 w-3.5 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-[#2A211C] bg-ember shadow-[0_0_14px_rgb(255_106_43/0.9)]"
          style={{ bottom: `${pct}%` }}
        />
      </div>
      <div className="flex flex-col justify-between">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-crema/60">{p.summitLabel}</p>
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-crema/60">{p.label}</p>
          <p className="mt-0.5 font-display text-[15px] font-bold leading-tight text-crema">
            {p.prefix} <span data-alt-readout className="tabular-nums">{p.altitude.toLocaleString('en-US')}</span> {p.unit}
          </p>
          <p className="mt-1 text-[12px] text-crema/75">{p.sub}</p>
        </div>
      </div>
    </div>
  )
}

/** WhatsApp-style phone showing the win-back conversation. Final state by default; the section timeline animates it. */
export function RegularsPhone() {
  return (
    <div
      role="img"
      aria-label={c.ariaLabel}
      className="relative mx-auto flex h-[600px] w-full max-w-[360px] flex-col overflow-hidden rounded-[2.5rem] border border-crema/15 bg-[#0D0A08] p-2 shadow-[0_40px_120px_-30px_rgb(255_106_43/0.4)]"
    >
      <div className="flex flex-1 flex-col overflow-hidden rounded-[2rem] bg-[#15100D]" aria-hidden="true">
        <div className="flex items-center gap-3 border-b border-crema/10 bg-[#1B1411] px-4 pb-3 pt-5">
          <span className="text-crema/60">‹</span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ember font-display text-sm font-extrabold text-espresso">K</span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-crema">{c.contact}</p>
            <p data-chat-status className="truncate text-[11px] text-ice/80">
              {c.status}
            </p>
          </div>
        </div>

        <div
          className="flex flex-1 flex-col justify-end overflow-hidden px-3 pb-3"
          style={{ backgroundImage: 'radial-gradient(rgb(243 231 217 / 0.035) 1px, transparent 1px)', backgroundSize: '14px 14px' }}
        >
          <Step>
            <p className="mx-auto w-max max-w-full rounded-full bg-crema/10 px-3 py-1 text-center font-mono text-[10px] tracking-[0.06em] text-crema/70">
              {c.system}
            </p>
          </Step>
          <Step>
            <Bubble time={c.times.winBack}>{c.winBack}</Bubble>
          </Step>
          <Step>
            <Bubble time={c.times.winBack}>
              <ProgressCard />
            </Bubble>
          </Step>
          <Step>
            <Bubble out time={c.times.reply}>
              {c.reply}
            </Bubble>
          </Step>
          <Step>
            <Bubble time={c.times.confirm}>{c.confirm}</Bubble>
          </Step>
          {/* Typing indicator: hidden in the final state, shown by the timeline */}
          <div data-typing className="overflow-hidden" style={{ height: 0, opacity: 0, visibility: 'hidden' }}>
            <div className="pt-2">
              <div className="mr-auto flex w-max items-center gap-1 rounded-2xl rounded-bl-md bg-[#2A211C] px-4 py-3">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-1.5 w-1.5 rounded-full bg-crema" style={{ animation: `kova-typing 1s ease-in-out ${i * 0.15}s infinite` }} />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-crema/10 px-3 py-3">
          <span className="flex-1 rounded-full bg-[#221A16] px-4 py-2 text-xs text-crema/60">Message</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1F4D3E] text-xs text-crema">●</span>
        </div>
      </div>
    </div>
  )
}
