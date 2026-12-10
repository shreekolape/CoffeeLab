import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { Marquee } from '../components/Marquee'
import { useReducedMotion } from '../hooks/useReducedMotion'

// Written in capitals already: CSS uppercase would turn "µm" into "ΜM".
const ORIGINS = ['CHIKMAGALUR', 'ARAKU', 'COORG', 'BABA BUDANGIRI']
const PROCESS = ['COLD BREW 18 HRS', 'POUR-OVER 93°C', 'ROAST 212°C', 'GRIND 400 µm']

export function MarqueeTicker() {
  const ref = useRef<HTMLElement>(null)
  const boost = useRef(0)
  const reduced = useReducedMotion()

  // Scrolling speeds the rows up; the boost decays back to zero.
  useEffect(() => {
    if (reduced || !ref.current) return
    const st = ScrollTrigger.create({
      trigger: ref.current,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        boost.current = Math.min(Math.abs(self.getVelocity()) / 450, 3)
      },
    })
    const decay = () => {
      boost.current *= 0.92
    }
    gsap.ticker.add(decay)
    return () => {
      st.kill()
      gsap.ticker.remove(decay)
    }
  }, [reduced])

  return (
    <section ref={ref} aria-label="Origins and brewing numbers" className="relative border-y border-crema/10 bg-espresso py-8 md:py-12">
      <p className="sr-only">
        Origins: Chikmagalur, Araku, Coorg, Baba Budangiri. Cold brew 18 hours, pour-over at 93°C, roast at 212°C, grind
        400 microns.
      </p>
      <div aria-hidden="true" className="flex flex-col gap-3 font-mono text-[clamp(1.5rem,4.2vw,3.75rem)] font-medium leading-none tracking-[-0.01em] tabular-nums md:gap-5">
        <Marquee items={ORIGINS} direction={1} speed={55} boost={boost} running={!reduced} className="text-crema" />
        <Marquee items={PROCESS} direction={-1} speed={45} boost={boost} running={!reduced} className="text-crema/45" />
      </div>
    </section>
  )
}
