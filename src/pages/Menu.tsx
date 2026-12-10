import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { PageHero } from '../components/PageHero'
import { Price } from '../components/Price'
import { usePageMeta } from '../hooks/usePageMeta'
import { useLenis } from '../hooks/useLenis'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import { categories, menu, type Filter, type MenuItem } from '../data/menu'
import { useTray } from '../context/Tray'
import { TrayButton, TrayPanel } from '../sections/menu/Tray'

/** A small ember dot arcs from the Add button to the tray. */
function flyToTray(from: HTMLElement) {
  const target = document.querySelector('[data-tray-button]')
  if (!target || prefersReducedMotion()) return
  const a = from.getBoundingClientRect()
  const b = target.getBoundingClientRect()
  const dot = document.createElement('div')
  dot.setAttribute('aria-hidden', 'true')
  dot.className = 'pointer-events-none fixed left-0 top-0 z-cursor h-3 w-3 rounded-full bg-ember shadow-[0_0_16px_rgb(255_106_43/0.9)]'
  document.body.appendChild(dot)
  const x0 = a.left + a.width / 2
  const y0 = a.top + a.height / 2
  const x1 = b.left + b.width / 2
  const y1 = b.top + b.height / 2
  gsap.set(dot, { x: x0, y: y0, xPercent: -50, yPercent: -50 })
  gsap.to(dot, { x: x1, duration: 0.65, ease: 'power1.inOut' })
  gsap.to(dot, {
    y: Math.min(y0, y1) - 120,
    duration: 0.3,
    ease: 'power2.out',
    onComplete: () => {
      gsap.to(dot, { y: y1, scale: 0.4, duration: 0.35, ease: 'power2.in', onComplete: () => dot.remove() })
    },
  })
}

function MenuRow({ item }: { item: MenuItem }) {
  const { add } = useTray()
  const [added, setAdded] = useState(false)
  const timer = useRef<number>()

  return (
    <li data-menu-anim className="grid grid-cols-[1fr_auto] items-start gap-x-6 border-b border-crema/10 py-6 md:py-7">
      <div className="min-w-0">
        <h3 className="font-display text-[clamp(1.125rem,1rem+0.6vw,1.5rem)] font-semibold tracking-tight">{item.name}</h3>
        <p className="mt-1.5 text-crema/70">{item.notes}</p>
        {item.origin && (
          <p className="label-mono mt-3 text-ice">
            {item.origin} · Alt {item.alt}
          </p>
        )}
      </div>
      <div className="flex flex-col items-end gap-3">
        <Price value={item.price} className="font-display text-lg font-semibold md:text-xl" />
        <button
          type="button"
          onClick={(e) => {
            add(item.id)
            flyToTray(e.currentTarget)
            setAdded(true)
            window.clearTimeout(timer.current)
            timer.current = window.setTimeout(() => setAdded(false), 1200)
          }}
          aria-label={`Add ${item.name} to tray, ₹${item.price}`}
          className={`flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-label font-medium uppercase tracking-[0.12em] transition-colors duration-300 ${
            added ? 'border-ember bg-ember text-espresso' : 'border-crema/20 text-crema hover:border-crema hover:bg-crema hover:text-espresso'
          }`}
        >
          <span aria-hidden="true">{added ? '✓' : '+'}</span>
          {added ? 'Added' : 'Add'}
        </button>
      </div>
    </li>
  )
}

export default function Menu() {
  usePageMeta({
    title: 'Menu',
    description: 'Single-origin espresso, pour-overs, cold brew and bites at KOVA Coffee Lab, Koregaon Park, Pune.',
  })
  const [filter, setFilter] = useState<Filter>('all')
  const [trayOpen, setTrayOpen] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const animateIn = useRef(false)
  const lenis = useLenis()

  const changeFilter = (next: Filter) => {
    if (next === filter) return
    const list = listRef.current
    if (!list || prefersReducedMotion()) {
      setFilter(next)
      return
    }
    const items = list.querySelectorAll('[data-menu-anim]')
    gsap.killTweensOf(items)
    gsap.to(items, {
      opacity: 0,
      y: 14,
      duration: 0.22,
      stagger: 0.01,
      ease: 'power2.in',
      onComplete: () => {
        animateIn.current = true
        setFilter(next)
      },
    })
  }

  // After the filter swaps the list: stagger the new items in, re-measure triggers.
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    if (animateIn.current) {
      animateIn.current = false
      const items = list.querySelectorAll('[data-menu-anim]')
      gsap.fromTo(items, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.035, ease: 'expo.out', clearProps: 'opacity,transform' })
      // If the list top scrolled out of view, bring it back.
      const top = barRef.current?.getBoundingClientRect().top ?? 0
      if (top < 0) {
        const y = window.scrollY + top - 120
        if (lenis) lenis.scrollTo(y)
        else window.scrollTo({ top: y })
      }
    }
    ScrollTrigger.refresh()
  }, [filter, lenis])

  const groups = categories.filter((c) => c.id !== 'all' && (filter === 'all' || filter === c.id))

  return (
    <>
      <PageHero eyebrow="All coffee single origin · Karnataka & Araku" title="Menu" />

      <section aria-label="Menu" className="container-site pb-40">
        <div
          ref={barRef}
          className="sticky top-[calc(var(--nav-h)+0.5rem)] z-30 -mx-2 mb-10 overflow-x-auto rounded-full border border-crema/10 bg-espresso/80 p-1.5 backdrop-blur-md no-scrollbar sm:mx-0 sm:w-max"
        >
          <div role="group" aria-label="Filter menu by category" className="flex w-max gap-1">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={filter === c.id}
                onClick={() => changeFilter(c.id)}
                className={`rounded-full px-4 py-2.5 font-mono text-label font-medium uppercase tracking-[0.12em] transition-colors duration-300 ${
                  filter === c.id ? 'bg-ember text-espresso' : 'text-crema/70 hover:bg-crema/10 hover:text-crema'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <p className="sr-only" role="status">
          {filter === 'all' ? `Showing all ${menu.length} items` : `Showing ${menu.filter((m) => m.category === filter).length} ${filter} items`}
        </p>
        <div ref={listRef}>
          {groups.map((g) => {
            const items = menu.filter((m) => m.category === g.id)
            return (
              <div key={g.id} className="grid gap-x-16 border-t border-crema/15 pt-8 lg:grid-cols-[minmax(0,1fr)_2fr] [&:not(:first-child)]:mt-16">
                <div data-menu-anim className="mb-4 lg:mb-0">
                  <div className="lg:sticky lg:top-[calc(var(--nav-h)+5rem)]">
                    <h2 className="display text-h2">{g.label}</h2>
                    <p className="mt-3 text-crema/70">{g.blurb}</p>
                    <p className="label-mono mt-3 text-muted">{String(items.length).padStart(2, '0')} items</p>
                  </div>
                </div>
                <ul>
                  {items.map((item) => (
                    <MenuRow key={item.id} item={item} />
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </section>

      <TrayButton onOpen={() => setTrayOpen(true)} expanded={trayOpen} />
      <TrayPanel open={trayOpen} onClose={() => setTrayOpen(false)} />
    </>
  )
}
