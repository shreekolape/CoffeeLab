import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'
import { useAppState } from '../context/AppState'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import { readStore, writeStore } from '../lib/storage'

const KEY = 'kova-preloaded'

/** First-visit-per-session preloader: 0 → 100% "brewing" counter, then the curtain lifts. ≤ 1.4 s total. */
export function Preloader() {
  const { setPreloaderDone } = useAppState()
  const [show] = useState(() => !prefersReducedMotion() && readStore(KEY, 'session') !== '1')
  const [mounted, setMounted] = useState(show)
  const rootRef = useRef<HTMLDivElement>(null)
  const countRef = useRef<HTMLSpanElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!show || !root) {
      setPreloaderDone(true)
      return
    }
    writeStore(KEY, '1', 'session')
    const html = document.documentElement
    html.style.overflow = 'hidden'

    const counter = { v: 0 }
    const tl = gsap.timeline({
      onComplete: () => {
        html.style.overflow = ''
        setMounted(false)
      },
    })
    tl.to(counter, {
      v: 100,
      duration: 0.85,
      ease: 'power2.inOut',
      onUpdate: () => {
        if (countRef.current) countRef.current.textContent = String(Math.round(counter.v)).padStart(3, '0')
        if (lineRef.current) lineRef.current.style.transform = `scaleX(${counter.v / 100})`
      },
    })
      .add(() => setPreloaderDone(true))
      .to(root.querySelectorAll('[data-pre-fade]'), { opacity: 0, duration: 0.2, ease: 'power1.out' }, '<')
      .to(root, { yPercent: -100, duration: 0.5, ease: 'expo.inOut' }, '<0.02')

    return () => {
      tl.kill()
      html.style.overflow = ''
    }
  }, [show, setPreloaderDone])

  if (!mounted) return null

  return (
    <div
      ref={rootRef}
      role="status"
      aria-label="Loading KOVA Coffee Lab"
      className="fixed inset-0 z-preloader flex flex-col justify-between bg-espresso px-gutter py-8"
    >
      <div data-pre-fade className="label-mono flex justify-between text-muted">
        <span>KOVA Coffee Lab</span>
        <span className="text-ice">ALT 1,800 M</span>
      </div>
      <div data-pre-fade className="flex items-end justify-between gap-6">
        <p className="label-mono text-crema">Brewing at 93°C</p>
        <p className="font-mono text-[clamp(3.5rem,12vw,9rem)] font-medium leading-none tracking-tight text-crema tabular-nums">
          <span ref={countRef}>000</span>
          <span className="text-ember">%</span>
        </p>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-px bg-crema/10">
        <div ref={lineRef} className="h-full origin-left scale-x-0 bg-ember" />
      </div>
    </div>
  )
}
