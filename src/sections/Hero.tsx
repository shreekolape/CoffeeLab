import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { usePageReady } from '../context/AppState'
import { useGPUTier } from '../hooks/useGPUTier'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { MagneticButton } from '../components/MagneticButton'
import { CircularBadge } from '../components/CircularBadge'
import { site } from '../data/site'

const HeroScene = lazy(() => import('../three/HeroScene'))

/** If anything in the 3D scene throws, quietly keep the CSS fallback. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    if (import.meta.env.DEV) console.info('[KOVA] 3D hero disabled:', error)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/** Rich static backdrop: shown alone without WebGL, and as ambient glow behind the 3D cup. */
function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div
        className="absolute inset-0"
        style={{
          background: [
            'radial-gradient(38% 42% at 70% 38%, rgb(255 106 43 / 0.28), transparent 70%)',
            'radial-gradient(26% 30% at 72% 30%, rgb(255 180 120 / 0.14), transparent 70%)',
            'radial-gradient(40% 40% at 12% 85%, rgb(166 220 255 / 0.06), transparent 70%)',
            'linear-gradient(180deg, #120D0B 0%, #0F0B09 100%)',
          ].join(','),
        }}
      />
      <div className="absolute left-[70%] top-[38%] h-[46vmin] w-[46vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-crema/[0.06] max-md:left-1/2 max-md:top-[30%]" />
      <div className="absolute left-[70%] top-[38%] h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-crema/[0.04] max-md:left-1/2 max-md:top-[30%]" />
    </div>
  )
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const sceneWrapRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLHeadingElement>(null)
  const mouse = useRef({ x: 0, y: 0 })
  const scroll = useRef(0)

  const ready = usePageReady()
  const reduced = useReducedMotion()
  const gpu = useGPUTier()
  const [load3D, setLoad3D] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const [onScreen, setOnScreen] = useState(true)

  // Load the 3D chunk on the visitor's first interaction (or after a few idle
  // seconds), so WebGL setup and shader compilation never compete with first paint.
  useEffect(() => {
    if (!gpu.webgl || !ready || load3D) return
    const events = ['pointermove', 'pointerdown', 'wheel', 'touchstart', 'keydown', 'scroll'] as const
    let timer = 0
    const cleanup = () => {
      events.forEach((e) => window.removeEventListener(e, go))
      window.clearTimeout(timer)
    }
    function go() {
      cleanup()
      setLoad3D(true)
    }
    events.forEach((e) => window.addEventListener(e, go, { passive: true }))
    timer = window.setTimeout(go, 3500)
    return cleanup
  }, [gpu.webgl, ready, load3D])

  // Pointer → normalised coordinates for parallax and steam.
  useEffect(() => {
    if (reduced) return
    const onMove = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [reduced])

  // Pause rendering when the hero is off screen.
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { rootMargin: '0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Scroll-out: feed progress to the scene, fade it, drift the type.
  useEffect(() => {
    const section = sectionRef.current
    if (!section || reduced) return
    const ctx = gsap.context(() => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
            onUpdate: (self) => {
              scroll.current = self.progress
            },
          },
        })
        .to(sceneWrapRef.current, { opacity: 0, ease: 'none', duration: 0.55 }, 0.35)
        .to(contentRef.current, { yPercent: -18, opacity: 0.25, ease: 'none', duration: 1 }, 0)
    }, section)
    return () => ctx.revert()
  }, [reduced])

  // Intro: KOVA letter by letter once the preloader/curtain is gone.
  useEffect(() => {
    if (!ready || reduced || !contentRef.current) return
    const ctx = gsap.context(() => {
      gsap
        .timeline({ delay: 0.05 })
        .from('[data-letter]', { yPercent: 108, rotate: 6, duration: 1.4, stagger: 0.075, ease: 'expo.out' })
        .from('[data-intro]', { y: 28, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out', clearProps: 'opacity,transform' }, 0.35)
        .from('[data-badge]', { scale: 0.6, opacity: 0, rotate: -40, duration: 1.2, ease: 'expo.out', clearProps: 'all' }, 0.5)
    }, sectionRef.current!)
    return () => ctx.revert()
  }, [ready, reduced])

  // Re-measure after the page finishes its own layout work.
  useEffect(() => {
    if (sceneReady) ScrollTrigger.refresh()
  }, [sceneReady])

  return (
    <section ref={sectionRef} aria-label="Introduction" className="relative h-[100svh] min-h-[560px] overflow-hidden">
      <Backdrop />

      <div ref={sceneWrapRef} aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className={`absolute inset-0 transition-opacity duration-[1400ms] ease-out ${sceneReady ? 'opacity-100' : 'opacity-0'}`}>
          {load3D && (
            <SceneBoundary>
              <Suspense fallback={null}>
                <HeroScene
                  mouse={mouse}
                  scroll={scroll}
                  active={onScreen}
                  still={reduced}
                  low={gpu.low}
                  onReady={() => setSceneReady(true)}
                />
              </Suspense>
            </SceneBoundary>
          )}
        </div>
      </div>

      {/* Legibility vignette under the type */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-espresso via-espresso/60 to-transparent" />

      <div ref={contentRef} className="container-site relative flex h-full flex-col justify-end pb-24 pt-[var(--nav-h)] sm:pb-20 md:pb-16">
        <p data-intro className="label-mono mb-3 max-w-[30ch] text-ice sm:max-w-none md:mb-1">
          {site.journey}
        </p>
        <h1
          ref={wordRef}
          aria-label="KOVA Coffee Lab"
          className="-ml-[0.04em] flex font-display text-[clamp(5.5rem,27vw,26rem)] font-extrabold leading-[0.8] tracking-[-0.055em]"
        >
          {'KOVA'.split('').map((l, i) => (
            <span key={i} aria-hidden="true" className="reveal-mask">
              <span data-letter className="reveal-inner origin-bottom-left">
                {l}
              </span>
            </span>
          ))}
        </h1>
        <div className="mt-6 flex flex-col gap-6 md:mt-8 md:flex-row md:items-end md:justify-between">
          <p data-intro className="font-display text-h3 font-semibold">
            {site.tagline}
          </p>
          <div data-intro className="flex flex-wrap gap-3">
            <MagneticButton>
              <Link to="/menu" className="btn-primary">
                See the menu <span aria-hidden="true">→</span>
              </Link>
            </MagneticButton>
            <Link to="/visit" className="btn-secondary">
              Find us
            </Link>
          </div>
        </div>
      </div>

      <div data-badge className="absolute right-gutter top-[calc(var(--nav-h)+1.25rem)] w-24 sm:w-28 md:top-[22%] md:w-36 lg:w-40">
        <CircularBadge to="/menu" label="See the menu" text="Single origin • Karnataka • Specialty • " />
      </div>
    </section>
  )
}
