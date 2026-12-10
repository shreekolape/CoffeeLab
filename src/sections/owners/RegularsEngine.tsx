import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { gsap, ScrollTrigger } from '../../lib/gsap'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { RevealText } from '../../components/RevealText'
import { MagneticButton } from '../../components/MagneticButton'
import { whatsappLink } from '../../data/site'
import { regulars, type RegularsIcon } from '../../data/owners'
import { RegularsPhone } from './regulars/RegularsPhone'
import { RegularsDashboard, fmtCount } from './regulars/RegularsDashboard'
import { RewardsTrack } from './regulars/RewardsTrack'

const ICONS: Record<RegularsIcon, ReactNode> = {
  winback: (
    <>
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </>
  ),
  usual: (
    <>
      <path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z" />
      <path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16" />
      <path d="M8 3.5c0 1.5 1 1.5 1 3M12 3.5c0 1.5 1 1.5 1 3" />
    </>
  ),
  theme: (
    <>
      <path d="m3 20 6.5-11 4 6.5 2.5-3.5L21 20H3Z" />
      <path d="M9.5 9V4l3.5 1.4-3.5 1.4" />
    </>
  ),
  slow: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  birthday: (
    <>
      <path d="M4 21h16M5 21v-7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7" />
      <path d="M5 16c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0" />
      <path d="M12 12V8.5M12 6c-.9-.9-.9-1.8 0-2.7.9.9.9 1.8 0 2.7Z" />
    </>
  ),
  friend: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <circle cx="16.5" cy="9.5" r="2.5" />
      <path d="M15.2 14.2A4.5 4.5 0 0 1 21 18.5" />
    </>
  ),
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-ember" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  )
}

/**
 * Plays the phone conversation, then counts the dashboard up when Riya replies
 * (and the dashboard is on screen). The markup's default is the final frame, so
 * reduced motion and no-JS visitors see everything at once.
 */
function useRegularsTimeline(stageRef: RefObject<HTMLDivElement>, reduced: boolean, onDone: () => void) {
  const replayRef = useRef<() => void>(() => {})
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    const stage = stageRef.current
    if (!stage || reduced) return
    const q = <T extends Element = HTMLElement>(sel: string) => Array.from(stage.querySelectorAll<T>(sel))
    const counts = q('[data-count]')
    const [readout] = q('[data-alt-readout]')
    const [status] = q('[data-chat-status]')
    const c = regulars.chat
    const pct = (c.progress.altitude / c.progress.summit) * 100
    const setCount = (el: HTMLElement, v: number) => (el.textContent = fmtCount(v, el.dataset.prefix, el.dataset.suffix))

    const ctx = gsap.context(() => {
      const steps = q('[data-chat-step]')
      const [typing] = q('[data-typing]')
      const [clip] = q<SVGRectElement>('[data-spark-clip]')
      const [dashboard] = q('[data-dashboard]')
      const clipW = Number(clip.getAttribute('width'))

      // Dashboard timeline (counts, sparkline, funnel)
      const dash = gsap.timeline({ paused: true })
      counts.forEach((el) => {
        const o = { v: 0 }
        dash.fromTo(o, { v: 0 }, { v: Number(el.dataset.count), duration: 1.5, ease: 'power3.out', onUpdate: () => setCount(el, o.v) }, 0)
      })
      dash
        // The sparkline draws on left → right through its clip rect (aspect-independent).
        .fromTo(clip, { attr: { width: 0 } }, { attr: { width: clipW }, duration: 1.4, ease: 'power2.inOut' }, 0)
        .fromTo('[data-spark-dot]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, stagger: 0.3 }, 0.15)
        .fromTo('[data-spark-area]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 0.6)
        .fromTo('[data-spark-end]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, 1.2)
        .fromTo('[data-funnel-bar]', { scaleX: 0 }, { scaleX: 1, duration: 1.3, ease: 'power3.out' }, 0.1)
        .fromTo('[data-activity]', { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.3)
      counts.forEach((el) => setCount(el, 0))

      let replied = false
      let dashSeen = false
      const maybeCount = () => {
        if (replied && dashSeen && dash.progress() === 0 && !dash.isActive()) dash.play()
      }

      // Phone timeline
      const chat = gsap.timeline({ paused: true, onComplete: () => doneRef.current() })
      const show = (el: Element, at: number) =>
        chat.fromTo(el, { height: 0, autoAlpha: 0 }, { height: 'auto', autoAlpha: 1, duration: 0.5, ease: 'power3.out' }, at)
      const typingFor = (at: number, dur: number) => {
        chat
          .call(() => void (status.textContent = c.typingStatus), undefined, at)
          .to(typing, { height: 'auto', autoAlpha: 1, duration: 0.25, ease: 'power2.out' }, at)
          .to(typing, { height: 0, autoAlpha: 0, duration: 0.2, ease: 'power2.in' }, at + dur)
          .call(() => void (status.textContent = c.status), undefined, at + dur)
      }
      const progress = { v: 0 }
      show(steps[0], 0.2)
      typingFor(0.7, 1)
      show(steps[1], 1.75)
      typingFor(2.5, 0.8)
      show(steps[2], 3.35)
      chat
        .fromTo('[data-alt-fill]', { height: '0%' }, { height: `${pct}%`, duration: 1.3, ease: 'power2.out' }, 3.6)
        .fromTo('[data-alt-marker]', { bottom: '0%' }, { bottom: `${pct}%`, duration: 1.3, ease: 'power2.out' }, 3.6)
        .fromTo(
          progress,
          { v: 0 },
          { v: c.progress.altitude, duration: 1.3, ease: 'power2.out', onUpdate: () => void (readout.textContent = Math.round(progress.v).toLocaleString('en-US')) },
          3.6,
        )
      show(steps[3], 5.3)
      chat.call(() => {
        replied = true
        maybeCount()
      }, undefined, 5.45)
      typingFor(6.3, 0.8)
      show(steps[4], 7.15)
      readout.textContent = '0'

      const st = ScrollTrigger.create({ trigger: stage, start: 'top 70%', once: true, onEnter: () => chat.play() })
      if (st.start > ScrollTrigger.maxScroll(window) - 1) chat.play()
      ScrollTrigger.create({
        trigger: dashboard,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          dashSeen = true
          maybeCount()
        },
      })

      replayRef.current = () => {
        replied = false
        dashSeen = true // it's on screen: the visitor just clicked Replay beside it
        dash.pause(0)
        chat.restart()
      }
    }, stage)

    return () => {
      ctx.revert()
      counts.forEach((el) => (el.textContent = el.dataset.final ?? ''))
      if (readout) readout.textContent = c.progress.altitude.toLocaleString('en-US')
      if (status) status.textContent = c.status
      replayRef.current = () => {}
    }
  }, [stageRef, reduced])

  return () => replayRef.current()
}

export function RegularsEngine() {
  const stageRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [done, setDone] = useState(false)
  const replay = useRegularsTimeline(stageRef, reduced, () => setDone(true))

  return (
    <section
      id={regulars.id}
      tabIndex={-1}
      aria-labelledby="regulars-title"
      className="relative overflow-hidden border-y border-crema/10 bg-roast/30 py-28 outline-none md:py-44"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(60% 40% at 70% 0%, rgb(255 106 43 / 0.18), transparent 70%), radial-gradient(40% 30% at 0% 60%, rgb(255 106 43 / 0.06), transparent 70%)' }}
      />
      <div className="container-site relative">
        <p className="label-mono text-ice">{regulars.eyebrow}</p>
        <RevealText
          as="h2"
          id="regulars-title"
          text={regulars.headline}
          className="display mt-6 max-w-[14ch] text-[clamp(2.75rem,0.75rem+8vw,10.5rem)] leading-[0.9] tracking-[-0.05em]"
        />
        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <p className="max-w-2xl text-[clamp(1.125rem,1rem+0.7vw,1.625rem)] leading-snug text-crema/80">{regulars.sub}</p>
          <span className="inline-flex w-max max-w-full flex-wrap items-center gap-2 rounded-full border border-ember/40 bg-ember/10 px-3.5 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-ember">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-ember" />
            {regulars.pill}
          </span>
        </div>

        {/* Hero mockup: phone first, then the owner's dashboard */}
        <div ref={stageRef} className="mt-20 grid items-center gap-12 md:mt-28 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-16 xl:gap-24">
          <RegularsPhone />
          <div data-dashboard>
            <RegularsDashboard />
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setDone(false)
            replay()
          }}
          tabIndex={done && !reduced ? 0 : -1}
          aria-hidden={!(done && !reduced)}
          className={`label-mono mx-auto mt-8 flex items-center gap-2 text-muted transition-opacity hover:text-crema ${
            done && !reduced ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          <span aria-hidden="true">↻</span> Replay
        </button>

        <RewardsTrack />

        <ul className="mt-24 grid gap-px overflow-hidden rounded-[1.75rem] border border-crema/10 bg-crema/10 sm:grid-cols-2 md:mt-32 lg:grid-cols-3">
          {regulars.features.map((f) => (
            <li key={f.title} className="group flex flex-col bg-espresso p-6 transition-colors duration-500 hover:bg-roast md:p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-crema/10 text-crema transition-colors duration-500 group-hover:border-ember/50 group-hover:text-ember">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {ICONS[f.icon]}
                </svg>
              </span>
              <h3 className="mt-8 font-display text-lg font-semibold leading-tight tracking-tight">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-crema/75">{f.body}</p>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-col gap-4 rounded-[1.25rem] border border-crema/10 bg-espresso/60 px-5 py-4 md:flex-row md:items-center md:gap-6 md:px-6">
          <h3 className="label-mono shrink-0 text-crema">{regulars.neverSpam.label}</h3>
          <ul className="flex flex-wrap gap-2">
            {regulars.neverSpam.chips.map((chip) => (
              <li key={chip} className="flex items-center gap-2 rounded-full border border-crema/15 px-3.5 py-2 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-crema/85">
                <CheckIcon />
                {chip}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-24 flex flex-col items-start justify-between gap-8 border-t border-crema/10 pt-12 md:mt-32 md:flex-row md:items-center">
          <h3 className="display text-h2">{regulars.cta.title}</h3>
          <MagneticButton>
            <a href={whatsappLink(regulars.cta.whatsappText)} target="_blank" rel="noopener noreferrer" className="btn-primary">
              {regulars.cta.button} <span aria-hidden="true">↗</span>
              <span className="sr-only">(opens WhatsApp in a new tab)</span>
            </a>
          </MagneticButton>
        </div>
      </div>
    </section>
  )
}
