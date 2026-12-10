import { useEffect, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from '../lib/gsap'
import { drinks, type Drink } from '../data/drinks'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useIsTouch } from '../hooks/useIsTouch'
import { RevealText } from '../components/RevealText'
import { DrinkGlass } from './drinks/DrinkGlass'

function DrinkCard({ drink, index, interactive }: { drink: Drink; index: number; interactive: boolean }) {
  const cardRef = useRef<HTMLElement>(null)
  const liquidRef = useRef<SVGGElement>(null)

  useEffect(() => {
    const card = cardRef.current
    const liquid = liquidRef.current
    if (!card || !liquid || !interactive) return
    gsap.set(card, { transformPerspective: 900 })
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3.out' })
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3.out' })
    const ice = liquid.querySelector('[data-ice]')

    const move = (e: PointerEvent) => {
      const r = card.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      ry(px * 14)
      rx(-py * 10)
    }
    const enter = () => {
      // Liquid rises, then settles with a little slosh.
      gsap
        .timeline({ overwrite: true })
        .to(liquid, { scaleY: 1.08, transformOrigin: '50% 100%', duration: 0.35, ease: 'power2.out' })
        .to(liquid, { scaleY: 1, duration: 1.5, ease: 'elastic.out(1, 0.28)' })
      if (ice) gsap.timeline().to(ice, { y: -7, duration: 0.35, ease: 'power2.out' }).to(ice, { y: 0, duration: 1.6, ease: 'elastic.out(1, 0.3)' })
    }
    const leave = () => {
      rx(0)
      ry(0)
    }
    card.addEventListener('pointermove', move)
    card.addEventListener('pointerenter', enter)
    card.addEventListener('pointerleave', leave)
    return () => {
      card.removeEventListener('pointermove', move)
      card.removeEventListener('pointerenter', enter)
      card.removeEventListener('pointerleave', leave)
      gsap.set([card, liquid], { clearProps: 'transform' })
    }
  }, [interactive])

  return (
    <article
      ref={cardRef}
      data-cursor="view"
      className="relative flex w-[78vw] max-w-[360px] shrink-0 snap-center flex-col rounded-[2rem] border border-crema/10 bg-roast p-6 transition-colors duration-500 hover:border-crema/25 sm:w-[340px] lg:h-[min(76vh,660px)] lg:w-[min(27vw,400px)] lg:max-w-none"
    >
      <div className="label-mono flex justify-between text-muted">
        <span>No. {String(index + 1).padStart(2, '0')}</span>
        <span className="text-ice">{drink.temp}</span>
      </div>
      <div className="my-4 h-[250px] lg:h-auto lg:min-h-0 lg:flex-1">
        <DrinkGlass ref={liquidRef} drink={drink} />
      </div>
      <h3 className="display text-h3">{drink.name}</h3>
      <p className="mt-2 text-sm leading-relaxed text-crema/70">{drink.note}</p>
      <div className="mt-5 flex items-end justify-between border-t border-crema/10 pt-5">
        <span className="label-mono text-muted">Signature</span>
        <p className="font-display text-h3 font-bold tabular-nums text-ember">
          <span className="font-sans">₹</span>
          {drink.price}
        </p>
      </div>
      <Link to="/menu" className="absolute inset-0 rounded-[2rem]" aria-label={`${drink.name}, ₹${drink.price}. See it on the menu`} />
    </article>
  )
}

export function SignatureDrinks() {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const desktop = useMediaQuery('(min-width: 1024px)')
  const reduced = useReducedMotion()
  const touch = useIsTouch()
  const pinned = desktop && !reduced

  // Desktop: pin the section and translate the track sideways while scrolling down.
  // Layout effect so the pin-spacer is unwrapped before React removes the DOM.
  useLayoutEffect(() => {
    if (!pinned || !sectionRef.current || !trackRef.current) return
    const track = trackRef.current
    const ctx = gsap.context(() => {
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth)
      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (progressRef.current) progressRef.current.style.transform = `scaleX(${self.progress})`
          },
        },
      })
    }, sectionRef.current)
    return () => ctx.revert()
  }, [pinned])

  const header = (
    <header className={pinned ? 'w-[34vw] shrink-0 pr-10' : 'container-site mb-10'}>
      <p className="label-mono text-ice">Signature drinks · 04</p>
      <RevealText
        as="h2"
        id="drinks-title"
        text="Every layer, measured."
        className="display mt-5 text-[clamp(2.25rem,0.8rem+3.2vw,4.75rem)] leading-[0.92] tracking-[-0.045em]"
      />
      <p className="mt-6 max-w-sm text-crema/75">
        Our four signatures, drawn to scale. Every layer is labelled in millilitres, so you know exactly what's in the glass.
      </p>
      <p className="label-mono mt-8 flex items-center gap-3 text-muted">
        {pinned ? 'Keep scrolling' : 'Swipe'} <span aria-hidden="true" className="text-ember">→</span>
      </p>
    </header>
  )

  return (
    // Wrapper: GSAP's pin-spacer lives inside this React-owned node, so unmounting never trips over it.
    <div>
      <section ref={sectionRef} aria-labelledby="drinks-title" className="relative overflow-hidden bg-espresso">
        <div className={pinned ? 'flex h-[100svh] items-center' : 'py-24 md:py-32'}>
          {!pinned && header}
          <div
            ref={trackRef}
            className={
              pinned
                ? 'flex items-center gap-8 pl-gutter pr-[10vw] will-change-transform'
                : 'no-scrollbar flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto scroll-px-gutter px-gutter pb-6'
            }
          >
            {pinned && header}
            {drinks.map((d, i) => (
              <DrinkCard key={d.id} drink={d} index={i} interactive={!touch && !reduced} />
            ))}
          </div>
        </div>
        {pinned && (
          <div aria-hidden="true" className="absolute inset-x-gutter bottom-8 h-px bg-crema/10">
            <div ref={progressRef} className="h-full origin-left bg-ember" style={{ transform: 'scaleX(0)' }} />
          </div>
        )}
      </section>
    </div>
  )
}
