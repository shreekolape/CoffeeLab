import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { chapters, MAX_ALT } from '../data/descent'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { RevealText } from '../components/RevealText'
import { ChapterIllustration } from './descent/Illustrations'

/** Cool mountain slate → warm café brown, one stop per chapter. */
const BG_STOPS = ['#0B1317', '#0D1213', '#130E0B', '#180F0A', '#1D110A']
const pad = (n: number) => String(n).padStart(2, '0')
const fmt = (n: number) => Math.round(n).toLocaleString('en-US')

export function Descent() {
  const sectionRef = useRef<HTMLElement>(null)
  const storyRef = useRef<HTMLDivElement>(null)
  const readoutRef = useRef<HTMLSpanElement>(null)
  const mobileReadoutRef = useRef<HTMLSpanElement>(null)
  const markerRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [inStory, setInStory] = useState(false)
  const reduced = useReducedMotion()

  // Altimeter: altitude is interpolated between chapter centres, so each
  // chapter reads exactly its own altitude when it sits mid-screen.
  useEffect(() => {
    const section = sectionRef.current
    const story = storyRef.current
    if (!section || !story) return
    const els = Array.from(story.querySelectorAll<HTMLElement>('[data-chapter]'))
    const alts = chapters.map((c) => c.alt)
    let centers: number[] = []
    let lastIdx = -1

    const measure = () => {
      centers = els.map((el) => {
        const r = el.getBoundingClientRect()
        return r.top + window.scrollY + r.height / 2
      })
    }

    const update = () => {
      if (!centers.length) return
      const c = window.scrollY + window.innerHeight / 2
      const last = centers.length - 1
      let seg = 0
      let f = 0
      if (c >= centers[last]) {
        seg = last - 1
        f = 1
      } else if (c > centers[0]) {
        while (seg < last - 1 && c >= centers[seg + 1]) seg++
        f = (c - centers[seg]) / (centers[seg + 1] - centers[seg])
      }
      const alt = alts[seg] + (alts[seg + 1] - alts[seg]) * f
      const progress = 1 - alt / MAX_ALT

      const text = fmt(alt)
      if (readoutRef.current) readoutRef.current.textContent = text
      if (mobileReadoutRef.current) mobileReadoutRef.current.textContent = text
      if (markerRef.current) markerRef.current.style.top = `${progress * 100}%`
      if (fillRef.current) fillRef.current.style.transform = `scaleY(${progress})`
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`
      section.style.backgroundColor = gsap.utils.interpolate(BG_STOPS[seg], BG_STOPS[seg + 1], f) as string

      const idx = f < 0.5 ? seg : seg + 1
      if (idx !== lastIdx) {
        lastIdx = idx
        setActive(idx)
      }
    }

    const main = ScrollTrigger.create({
      trigger: story,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: update,
      onRefresh: () => {
        measure()
        update()
      },
    })
    const presence = ScrollTrigger.create({
      trigger: story,
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => setInStory(self.isActive),
    })
    measure()
    update()
    return () => {
      main.kill()
      presence.kill()
    }
  }, [])

  // Each chapter animates in as the altimeter reaches it.
  useEffect(() => {
    if (reduced || !storyRef.current) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-chapter]').forEach((el) => {
        gsap.from(el.querySelectorAll('[data-ch-anim]'), {
          y: 60,
          opacity: 0,
          duration: 1.1,
          stagger: 0.08,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 68%', once: true },
        })
      })
    }, storyRef.current)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section ref={sectionRef} aria-labelledby="descent-title" className="relative" style={{ backgroundColor: BG_STOPS[0] }}>
      <div className="container-site pb-8 pt-28 md:pt-40">
        <p className="label-mono text-ice">The Descent · 1,800 m → 0 m</p>
        <RevealText
          as="h2"
          id="descent-title"
          text="The Descent"
          className="display mt-5 text-[clamp(3rem,1rem+10vw,13rem)] leading-[0.88] tracking-[-0.05em]"
        />
        <p className="mt-8 max-w-xl text-lead text-crema/75">
          Every cup at KOVA starts on a hillside in Karnataka. Scroll down with it, from 1,800 metres to the table in front of you.
        </p>
      </div>

      <div ref={storyRef} className="container-site relative lg:grid lg:grid-cols-[minmax(260px,0.75fr)_2fr] lg:gap-16">
        {/* Desktop altimeter */}
        <aside aria-hidden="true" className="relative hidden lg:block">
          <div className="sticky top-0 flex h-[100svh] flex-col justify-center py-24">
            <p className="label-mono text-ice">Altimeter</p>
            <p className="mt-3 flex items-baseline font-mono text-[clamp(3rem,4.6vw,5.5rem)] font-medium leading-none tracking-tight tabular-nums">
              <span ref={readoutRef}>1,800</span>
              <span className="ml-3 text-[0.35em] text-ember">M</span>
            </p>
            <p className="label-mono mt-4 text-muted">
              {pad(active + 1)} / {pad(chapters.length)} · <span className="text-crema">{chapters[active].title}</span>
            </p>

            <div className="relative ml-1.5 mt-12 h-[44vh]">
              <div className="absolute left-0 top-0 h-full w-px bg-crema/15" />
              <div ref={fillRef} className="absolute left-0 top-0 h-full w-px origin-top bg-ember" style={{ transform: 'scaleY(0)' }} />
              {chapters.map((c, i) => (
                <div
                  key={c.alt}
                  className="absolute left-0 flex -translate-y-1/2 items-center gap-3"
                  style={{ top: `${(1 - c.alt / MAX_ALT) * 100}%` }}
                >
                  <span className={`h-px w-3 transition-colors duration-500 ${i <= active ? 'bg-ember' : 'bg-crema/40'}`} />
                  <span className={`label-mono transition-colors duration-500 ${i === active ? 'text-crema' : 'text-muted'}`}>
                    {c.altLabel} M
                  </span>
                </div>
              ))}
              <div ref={markerRef} className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2">
                <span className="absolute inset-0 rounded-full bg-ember" style={{ animation: 'kova-pulse-ring 1.8s ease-out infinite' }} />
                <span className="relative block h-3 w-3 rounded-full bg-ember shadow-[0_0_24px_rgb(255_106_43/0.9)]" />
              </div>
            </div>
          </div>
        </aside>

        <ol className="relative">
          {chapters.map((c, i) => (
            <li key={c.alt} data-chapter className="flex min-h-[100svh] flex-col justify-center py-20 lg:py-24">
              <article aria-labelledby={`chapter-${i}`}>
                <p data-ch-anim className="label-mono mb-3 text-ice">
                  {pad(i + 1)} / {pad(chapters.length)} · Alt {c.altLabel} m
                </p>
                <p
                  data-ch-anim
                  aria-hidden="true"
                  className={`display text-[clamp(4rem,1rem+11vw,11rem)] leading-[0.85] tracking-[-0.05em] tabular-nums transition-colors duration-700 ${
                    active === i ? 'text-crema' : 'text-outline'
                  }`}
                >
                  {c.altLabel}
                  <span className="ml-2 align-top text-[0.3em] text-ember">m</span>
                </p>
                <div className="mt-10 grid gap-10 md:grid-cols-[1fr_minmax(0,300px)] md:items-center lg:gap-14">
                  <div>
                    <h3 id={`chapter-${i}`} data-ch-anim className="display text-h2">
                      {c.title}
                    </h3>
                    <p data-ch-anim className="mt-4 max-w-md text-lead text-crema/80">
                      {c.body}
                    </p>
                    <ul data-ch-anim className="mt-6 flex flex-wrap gap-2" aria-label="Lab data">
                      {c.data.map((d) => (
                        <li key={d} className="rounded-full border border-ice/20 px-3 py-1.5 font-mono text-label tracking-[0.12em] text-ice">
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div data-ch-anim className="w-full max-w-[300px]">
                    <ChapterIllustration art={c.art} />
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>

      {/* Mobile: thin altitude bar pinned to the top while the story is on screen */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 top-0 z-[45] transition-opacity duration-300 lg:hidden ${inStory ? 'opacity-100' : 'opacity-0'}`}
      >
        <div className="h-[3px] bg-crema/10">
          <div ref={barRef} className="h-full origin-left bg-ember" style={{ transform: 'scaleX(0)' }} />
        </div>
        <div className="flex justify-end px-gutter pt-2">
          <span className="rounded-full border border-crema/10 bg-espresso/80 px-3 py-1 font-mono text-[11px] tracking-[0.12em] text-crema backdrop-blur-md tabular-nums">
            ALT <span ref={mobileReadoutRef}>1,800</span> M
          </span>
        </div>
      </div>
    </section>
  )
}
