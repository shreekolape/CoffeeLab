import { useEffect, useRef, type CSSProperties } from 'react'
import { gsap, ScrollTrigger } from '../../../lib/gsap'
import { useReducedMotion } from '../../../hooks/useReducedMotion'
import { regulars } from '../../../data/owners'

const r = regulars.rewards
const summit = r.stops[r.stops.length - 1].alt
/** 0 m start node + the three reward stops, positioned by altitude (0, ⅓, ⅔, 1). */
const nodes = [{ alt: 0, label: r.start, reward: '' }, ...r.stops]

/**
 * Horizontal on desktop, vertical on mobile. The ember line fills as the track
 * scrolls into view and each stop lights up when the line reaches it.
 * Default (no JS / reduced motion): fully lit.
 */
export function RewardsTrack() {
  const ref = useRef<HTMLOListElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const list = ref.current
    if (!list || reduced) return
    const items = Array.from(list.querySelectorAll<HTMLElement>('[data-stop]'))
    const ctx = gsap.context(() => {
      const fill = list.querySelector('[data-rw-fill]')
      const light = (p: number) => items.forEach((el) => (el.dataset.lit = String(p >= Number(el.dataset.at) - 0.001)))
      gsap.fromTo(
        fill,
        { scaleX: 0, scaleY: 0 },
        {
          scaleX: 1,
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: list,
            start: 'top 80%',
            end: 'top 50%',
            scrub: 0.6,
            onUpdate: (self) => light(self.progress),
            onRefresh: (self) => light(self.progress),
          },
        },
      )
      light(0)
      // If the end point can't be reached by scrolling, just show it lit.
      if (ScrollTrigger.maxScroll(window) < list.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.5) light(1)
    }, list)
    return () => {
      ctx.revert()
      items.forEach((el) => (el.dataset.lit = 'true'))
    }
  }, [reduced])

  return (
    <div className="mt-24 md:mt-32">
      <h3 className="display text-h3">{r.title}</h3>
      <ol ref={ref} className="relative mt-10 space-y-8 md:mt-14 md:h-[168px] md:space-y-0">
        {/* track + fill: vertical on mobile, horizontal on desktop */}
        <span aria-hidden="true" className="absolute bottom-2 left-[11px] top-2 w-px bg-crema/15 md:bottom-auto md:left-3 md:right-3 md:top-[11px] md:h-px md:w-auto" />
        <span
          aria-hidden="true"
          data-rw-fill
          className="absolute bottom-2 left-[11px] top-2 w-px origin-top bg-ember shadow-[0_0_12px_rgb(255_106_43/0.7)] md:bottom-auto md:left-3 md:right-3 md:top-[11px] md:h-px md:w-auto md:origin-left"
        />
        {nodes.map((n, i) => {
          const at = n.alt / summit
          const first = i === 0
          const lastNode = i === nodes.length - 1
          const align = first ? 'md:left-0 md:text-left' : lastNode ? 'md:right-0 md:text-right' : 'md:left-[var(--x)] md:-translate-x-1/2 md:text-center'
          return (
            <li
              key={n.label}
              data-stop
              data-at={at}
              data-lit="true"
              className={`group relative pl-12 md:absolute md:top-0 md:w-[27%] md:pl-0 ${align}`}
              style={{ '--x': `${at * 100}%` } as CSSProperties}
            >
              <span
                aria-hidden="true"
                className={`absolute left-0 top-0 flex h-6 w-6 items-center justify-center rounded-full border transition-[border-color,box-shadow] duration-500 md:static md:mb-5 ${
                  first ? 'md:mr-auto' : lastNode ? 'md:ml-auto' : 'md:mx-auto'
                } border-crema/25 bg-espresso group-data-[lit=true]:border-ember group-data-[lit=true]:shadow-[0_0_18px_rgb(255_106_43/0.6)]`}
              >
                <span className="h-2 w-2 rounded-full bg-crema/25 transition-colors duration-500 group-data-[lit=true]:bg-ember" />
              </span>
              <p className="label-mono text-muted transition-colors duration-500 group-data-[lit=true]:text-crema">{n.label}</p>
              {n.reward && (
                <p className="mt-2 text-crema/60 transition-colors duration-500 group-data-[lit=true]:text-crema/90">{n.reward}</p>
              )}
            </li>
          )
        })}
      </ol>
      <p className="mt-10 max-w-xl text-crema/70 md:mt-6">{r.caption}</p>
    </div>
  )
}
