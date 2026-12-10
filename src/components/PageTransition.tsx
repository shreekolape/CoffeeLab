import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { useAppState } from '../context/AppState'
import { scrollToTop, useLenis } from '../hooks/useLenis'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import { pageLabel } from '../data/site'
import { notFoundRoute, normalizePath, preloadRoute, routes } from '../routes'
import { Footer } from './Footer'

type Reveal = false | 'animate' | 'instant'

/**
 * Renders the routes one step behind the URL. On navigation an ember curtain wipes
 * in (showing the next page's name), the new page swaps in underneath and scroll
 * resets, then the curtain wipes away. Reduced motion swaps instantly.
 */
export function TransitionRoutes() {
  const location = useLocation()
  const [display, setDisplay] = useState(location)
  const displayRef = useRef(location)
  displayRef.current = display

  const lenis = useLenis()
  const lenisRef = useRef(lenis)
  lenisRef.current = lenis

  const { setTransitioning } = useAppState()
  const curtainRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const pathRef = useRef<HTMLSpanElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const pendingReveal = useRef<Reveal>(false)

  // GSAP owns the curtain transform from the start (parked off-screen left).
  useLayoutEffect(() => {
    gsap.set(curtainRef.current, { xPercent: -100 })
  }, [])

  // 1. URL changed → cover, preload, swap.
  useEffect(() => {
    const current = displayRef.current
    if (location.key === current.key) return

    const samePage = normalizePath(location.pathname) === normalizePath(current.pathname)
    if (samePage) {
      setDisplay(location)
      if (!location.hash) {
        if (lenisRef.current) lenisRef.current.scrollTo(0)
        else window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
      }
      return
    }

    let cancelled = false
    const curtain = curtainRef.current
    const label = labelRef.current

    if (prefersReducedMotion() || !curtain || !label) {
      preloadRoute(location.pathname).then(() => {
        if (cancelled) return
        pendingReveal.current = 'instant'
        setDisplay(location)
      })
      return () => {
        cancelled = true
      }
    }

    setTransitioning(true)
    label.textContent = pageLabel(normalizePath(location.pathname))
    if (pathRef.current) pathRef.current.textContent = normalizePath(location.pathname)

    tlRef.current?.kill()
    const x = Number(gsap.getProperty(curtain, 'xPercent'))
    if (x >= 100 || x <= -100) gsap.set(curtain, { xPercent: -100 })

    const covered = new Promise<void>((resolve) => {
      tlRef.current = gsap
        .timeline({ onComplete: resolve })
        .set(curtain, { visibility: 'visible' })
        .to(curtain, { xPercent: 0, duration: 0.55, ease: 'expo.inOut' })
        .fromTo(label, { yPercent: 110 }, { yPercent: 0, duration: 0.45, ease: 'expo.out' }, '-=0.32')
    })

    Promise.all([covered, preloadRoute(location.pathname)]).then(() => {
      if (cancelled) return
      pendingReveal.current = 'animate'
      setDisplay(location)
    })

    return () => {
      cancelled = true
    }
  }, [location, setTransitioning])

  // 2. New page is in the DOM (under the curtain) → reset scroll, then reveal.
  useLayoutEffect(() => {
    const mode = pendingReveal.current
    if (!mode) return
    pendingReveal.current = false

    scrollToTop(lenisRef.current)
    document.getElementById('main')?.focus({ preventScroll: true })

    if (mode === 'instant') {
      requestAnimationFrame(() => ScrollTrigger.refresh())
      return
    }

    const curtain = curtainRef.current
    const label = labelRef.current
    tlRef.current?.kill()
    tlRef.current = gsap
      .timeline({ onComplete: () => ScrollTrigger.refresh() })
      .to(label, { yPercent: -110, duration: 0.4, ease: 'expo.in' }, 0.08)
      .add(() => {
        ScrollTrigger.refresh()
        setTransitioning(false)
      }, 0.22)
      .to(curtain, { xPercent: 100, duration: 0.7, ease: 'expo.inOut' }, 0.2)
      .set(curtain, { visibility: 'hidden' })
  }, [display, setTransitioning])

  return (
    <>
      <main id="main" tabIndex={-1} className="relative outline-none">
        <Suspense fallback={<div className="min-h-[100svh]" aria-hidden="true" />}>
          <Routes location={display}>
            {routes.map(({ path, Component }) => (
              <Route key={path} path={path} element={<Component />} />
            ))}
            <Route path="*" element={<notFoundRoute.Component />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />

      <div
        ref={curtainRef}
        aria-hidden="true"
        className="invisible fixed inset-0 z-curtain flex flex-col justify-between bg-ember p-gutter text-espresso"
      >
        <span className="label-mono pt-4 opacity-70">KOVA Coffee Lab</span>
        <span className="-mx-[0.1em] block overflow-hidden px-[0.1em] py-[0.12em] font-display text-mega font-extrabold leading-none">
          <span ref={labelRef} className="block" />
        </span>
        <span className="label-mono flex justify-between pb-2 opacity-70">
          <span>Now entering</span>
          <span ref={pathRef} />
        </span>
      </div>
    </>
  )
}
