import { useEffect, useRef, type ReactNode } from 'react'
import { gsap } from '../lib/gsap'
import { spaceChips } from '../data/site'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { RevealText } from '../components/RevealText'

const icon = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" className="h-4 w-4 text-ember" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
)

const ICONS: Record<(typeof spaceChips)[number], ReactNode> = {
  'Fast Wi-Fi': icon(
    <>
      <path d="M2 9a15 15 0 0 1 20 0" />
      <path d="M5.5 12.5a10 10 0 0 1 13 0" />
      <path d="M9 16a5 5 0 0 1 6 0" />
      <circle cx="12" cy="19.5" r="0.8" fill="currentColor" />
    </>,
  ),
  'Plug points at every table': icon(
    <>
      <path d="M9 2v5M15 2v5" />
      <path d="M6 7h12v4a6 6 0 0 1-12 0V7Z" />
      <path d="M12 17v5" />
    </>,
  ),
  'Quiet zone upstairs': icon(
    <>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="3" y="14" width="4" height="6" rx="1.5" />
      <rect x="17" y="14" width="4" height="6" rx="1.5" />
    </>,
  ),
}

type Win = { left: string; top: string; w: string; h: string; depth: number; detail: 'lamp' | 'plant' | 'laptop' }

const WINDOWS: Win[] = [
  { left: '2%', top: '16%', w: '30%', h: '66%', depth: 50, detail: 'lamp' },
  { left: '35%', top: '4%', w: '31%', h: '80%', depth: -30, detail: 'plant' },
  { left: '69%', top: '22%', w: '28%', h: '58%', depth: 80, detail: 'laptop' },
]

function Window({ win }: { win: Win }) {
  return (
    <div data-depth={win.depth} className="absolute" style={{ left: win.left, top: win.top, width: win.w, height: win.h }}>
      {/* light spill */}
      <div className="absolute -inset-[30%] rounded-full bg-ember/25 blur-3xl" style={{ animation: 'kova-glow 5s ease-in-out infinite' }} />
      <div className="relative h-full w-full overflow-hidden rounded-t-full border-[5px] border-[#2A1D16] shadow-[0_30px_80px_-20px_rgb(255_106_43/0.5)]">
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,#FFD39C 0%,#FFA457 32%,#D2602A 66%,#5C260F 100%)' }} />
        {win.detail === 'lamp' && (
          <>
            <div className="absolute left-1/2 top-0 h-[26%] w-px bg-[#3A1A0B]/70" />
            <div className="absolute left-1/2 top-[26%] h-3 w-9 -translate-x-1/2 rounded-t-full bg-[#3A1A0B]/80" />
            <div className="absolute left-1/2 top-[27%] h-16 w-16 -translate-x-1/2 rounded-full bg-[#FFF1D6] opacity-80 blur-xl" />
          </>
        )}
        {win.detail === 'plant' && (
          <div className="absolute bottom-[18%] left-[14%] h-[30%] w-[40%]">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="absolute bottom-0 h-full w-[38%] origin-bottom rounded-[50%] bg-[#3A1A0B]/70"
                style={{ left: `${i * 18}%`, transform: `rotate(${(i - 1.5) * 18}deg)` }}
              />
            ))}
            <span className="absolute -bottom-[14%] left-[22%] h-[22%] w-[50%] rounded-b-lg bg-[#3A1A0B]/85" />
          </div>
        )}
        {win.detail === 'laptop' && (
          <div className="absolute bottom-[24%] left-1/2 h-[16%] w-[42%] -translate-x-1/2">
            <span className="absolute bottom-0 left-[10%] h-full w-[80%] skew-x-[-8deg] rounded-sm bg-[#3A1A0B]/75" />
            <span className="absolute bottom-[45%] right-[-18%] h-[30%] w-[16%] rounded-b-md bg-[#3A1A0B]/80" />
          </div>
        )}
        {/* table line */}
        <div className="absolute inset-x-0 bottom-[22%] h-[3px] bg-[#3A1A0B]/60" />
        {/* mullions */}
        <div className="absolute inset-y-0 left-1/2 w-[4px] -translate-x-1/2 bg-[#2A1D16]" />
        <div className="absolute inset-x-0 top-[48%] h-[4px] bg-[#2A1D16]" />
      </div>
      {/* reflection on the floor */}
      <div className="absolute left-[8%] top-full mt-3 h-[22%] w-[84%] rounded-[50%] bg-ember/30 blur-2xl" />
    </div>
  )
}

export function Space() {
  const artRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  // Gentle depth parallax between the windows (off for reduced motion).
  useEffect(() => {
    if (reduced || !artRef.current) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-depth]').forEach((el) => {
        const depth = Number(el.dataset.depth)
        gsap.fromTo(
          el,
          { y: depth },
          { y: -depth, ease: 'none', scrollTrigger: { trigger: artRef.current, start: 'top bottom', end: 'bottom top', scrub: true } },
        )
      })
    }, artRef.current)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section aria-labelledby="space-title" className="relative overflow-hidden py-24 md:py-40">
      <div className="container-site grid items-center gap-16 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div>
          <p className="label-mono text-ice">The space · Lane 6, Koregaon Park</p>
          <RevealText
            as="h2"
            id="space-title"
            text="Laptop-friendly. Late nights. Slow coffee."
            className="display mt-6 text-[clamp(2.5rem,1rem+5vw,6.5rem)] leading-[0.95] tracking-[-0.045em]"
          />
          <p className="mt-8 max-w-md text-lead text-crema/75">
            42 seats over two floors, warm light until 11 PM, and nobody rushing you out the door.
          </p>
          <ul className="mt-10 flex flex-wrap gap-3">
            {spaceChips.map((c) => (
              <li key={c} className="chip">
                {ICONS[c]}
                {c}
              </li>
            ))}
          </ul>
        </div>

        <div ref={artRef} aria-hidden="true" className="relative mx-auto aspect-[5/4] w-full max-w-[640px]">
          {WINDOWS.map((w) => (
            <Window key={w.left} win={w} />
          ))}
          <div className="absolute inset-x-0 bottom-0 h-px bg-crema/10" />
        </div>
      </div>
    </section>
  )
}
