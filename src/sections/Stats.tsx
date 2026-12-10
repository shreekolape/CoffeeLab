import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { stats } from '../data/site'
import { useReducedMotion } from '../hooks/useReducedMotion'

export function Stats() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  // Count up once the grid scrolls into view. Final values are in the HTML,
  // so without JS (or with reduced motion) the numbers are simply there.
  useEffect(() => {
    const root = ref.current
    if (!root || reduced) return
    const els = Array.from(root.querySelectorAll<HTMLElement>('[data-count]'))
    const run = () =>
      els.forEach((el, i) => {
        const target = Number(el.dataset.count)
        const o = { v: 0 }
        gsap.to(o, {
          v: target,
          duration: 1.6,
          delay: i * 0.12,
          ease: 'power3.out',
          onUpdate: () => {
            el.textContent = String(Math.round(o.v))
          },
        })
      })
    els.forEach((el) => (el.textContent = '0'))
    const st = ScrollTrigger.create({ trigger: root, start: 'top 85%', once: true, onEnter: run })
    if (st.start > ScrollTrigger.maxScroll(window) - 1) run()
    return () => {
      st.kill()
      els.forEach((el) => (el.textContent = el.dataset.count ?? ''))
    }
  }, [reduced])

  return (
    <section ref={ref} aria-label="KOVA in numbers" className="container-site py-24 md:py-36">
      <p className="label-mono mb-8 text-ice">Lab data · Lane 6</p>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[1.75rem] border border-crema/10 bg-crema/10 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="flex min-h-[200px] flex-col justify-between bg-espresso p-6 md:min-h-[260px] md:p-8">
            <dt className="label-mono order-2 mt-6 text-muted">{s.label}</dt>
            <dd className="order-1 flex items-baseline gap-2">
              <span data-count={s.value} className="display text-[clamp(3.25rem,1rem+7vw,8rem)] leading-none tracking-[-0.05em] tabular-nums">
                {s.display}
              </span>
              {s.unit && <span className="font-mono text-lead font-medium text-ember">{s.unit}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
