import { Fragment, useEffect, useRef, type ReactNode } from 'react'
import { gsap } from '../../lib/gsap'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useLenis } from '../../hooks/useLenis'
import { RevealText } from '../../components/RevealText'
import { MagneticButton } from '../../components/MagneticButton'
import { author } from '../../data/site'
import { customPages, features, phases, regulars, services, steps, type Feature, type ServiceIcon } from '../../data/owners'
import { ChatMockup, KanbanMockup, SummaryMockup } from './Mockups'

/* ------------------------------------------------------------------ */
/* Status strip                                                        */
/* ------------------------------------------------------------------ */

/** Ember-outlined "+ Regulars Engine" chip: smooth-scrolls (Lenis) to the section and moves focus there. */
function RegularsChip() {
  const lenis = useLenis()
  const reduced = useReducedMotion()
  return (
    <li className="col-span-2 flex items-center sm:ml-2">
      <a
        href={`#${regulars.id}`}
        onClick={(e) => {
          const target = document.getElementById(regulars.id)
          if (!target) return
          e.preventDefault()
          target.focus({ preventScroll: true })
          if (lenis) lenis.scrollTo(target)
          else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
        }}
        className="flex w-full items-center justify-center gap-2 rounded-full border border-ember bg-ember/10 px-3.5 py-2 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-ember shadow-[0_0_24px_-6px_rgb(255_106_43/0.7)] transition-colors hover:bg-ember hover:text-espresso sm:w-auto"
      >
        {regulars.stripChip}
        <span aria-hidden="true">↓</span>
      </a>
    </li>
  )
}

export function StatusStrip() {
  return (
    <ol aria-label="Toolkit roadmap" className="mt-10 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-0">
      {phases.map((p, i) => (
        <Fragment key={p.n}>
        <li className="flex items-center">
          <span
            className={`flex w-full items-center gap-2 rounded-full border px-3.5 py-2 font-mono text-[0.6875rem] uppercase tracking-[0.12em] sm:w-auto ${
              'live' in p && p.live ? 'border-ember bg-ember text-espresso' : 'border-crema/15 text-crema/75'
            }`}
          >
            Phase {p.n} · {p.label}
            {'live' in p && p.live ? <span className="font-medium">✓ Live</span> : <span className="sr-only">(coming soon)</span>}
          </span>
          {i < phases.length - 1 && p.n !== 2 && (
            <span aria-hidden="true" className="hidden px-2 text-muted sm:inline">
              →
            </span>
          )}
        </li>
        {p.n === 2 && <RegularsChip />}
        {p.n === 2 && (
          <li aria-hidden="true" className="hidden px-2 text-muted sm:inline">
            →
          </li>
        )}
        </Fragment>
      ))}
    </ol>
  )
}

/* ------------------------------------------------------------------ */
/* Feature blocks                                                      */
/* ------------------------------------------------------------------ */

const MOCKUPS: Record<Feature['id'], () => ReactNode> = {
  chat: () => <ChatMockup />,
  kanban: () => <KanbanMockup />,
  summary: () => <SummaryMockup />,
}

function Check() {
  return (
    <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0 text-ember" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" strokeOpacity="0.35" />
      <path d="m8 12.5 2.7 2.7L16 9.8" />
    </svg>
  )
}

export function Features() {
  return (
    <section aria-labelledby="features-title" className="container-site py-24 md:py-32">
      <p className="label-mono text-ice">What comes after the website</p>
      <RevealText as="h2" id="features-title" text="Three tools. Rolled out in phases." className="display mt-5 max-w-5xl text-h1" />
      <div className="mt-20 space-y-28 md:mt-28 md:space-y-40">
        {features.map((f, i) => (
          <article key={f.id} aria-labelledby={`feature-${f.id}`} className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <div className={i % 2 ? 'lg:order-2' : ''}>
              <span className="inline-flex items-center gap-2 rounded-full border border-ember/40 bg-ember/10 px-3.5 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-ember">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-ember" />
                Coming soon · Phase {f.phase}
              </span>
              <h3 id={`feature-${f.id}`} className="display mt-6 text-h2">
                {f.title}
              </h3>
              <p className="mt-5 max-w-xl text-lead text-crema/75">{f.body}</p>
              <ul className="mt-8 space-y-3.5">
                {f.benefits.map((b) => (
                  <li key={b} className="flex gap-3 text-crema/90">
                    <Check />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <div className={i % 2 ? 'lg:order-1' : ''}>{MOCKUPS[f.id]()}</div>
          </article>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */

const ICON_PATHS: Record<ServiceIcon, ReactNode> = {
  web: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18M6.5 6.5h.01M9 6.5h.01" />
    </>
  ),
  qr: (
    <>
      <rect x="3.5" y="3.5" width="6" height="6" rx="1" />
      <rect x="14.5" y="3.5" width="6" height="6" rx="1" />
      <rect x="3.5" y="14.5" width="6" height="6" rx="1" />
      <path d="M14.5 14.5h2v2M20.5 14.5v2M14.5 20.5h6M18 18h.01" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4" />
    </>
  ),
  chat: (
    <>
      <path d="M20 12a8 8 0 0 1-11.7 7.1L4 20l1-4A8 8 0 1 1 20 12Z" />
      <path d="M9 11h6M9 14h4" />
    </>
  ),
  star: <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z" />,
  loyalty: (
    <>
      <rect x="3" y="8" width="18" height="12" rx="2" />
      <path d="M12 8v12M3 12h18M12 8c-2-4-6-3-5 0M12 8c2-4 6-3 5 0" />
    </>
  ),
  chart: (
    <>
      <path d="M3.5 20.5h17" />
      <rect x="5" y="12" width="3" height="6" rx="0.5" />
      <rect x="10.5" y="8" width="3" height="10" rx="0.5" />
      <rect x="16" y="4" width="3" height="14" rx="0.5" />
    </>
  ),
  ai: (
    <>
      <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3Z" />
      <path d="M18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />
    </>
  ),
}

export function Services() {
  return (
    <section aria-labelledby="services-title" className="border-t border-crema/10 bg-roast/40 py-24 md:py-32">
      <div className="container-site">
        <p className="label-mono text-ice">Services</p>
        <RevealText as="h2" id="services-title" text="What we can build for you" className="display mt-5 max-w-5xl text-h1" />
        <ul className="mt-14 grid gap-px overflow-hidden rounded-[1.75rem] border border-crema/10 bg-crema/10 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => (
            <li key={s.title} className="group flex min-h-[220px] flex-col bg-espresso p-6 transition-colors duration-500 hover:bg-roast md:p-7">
              <div className="flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-crema/10 text-crema transition-colors duration-500 group-hover:border-ember/50 group-hover:text-ember">
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {ICON_PATHS[s.icon]}
                  </svg>
                </span>
                <span className="font-mono text-label text-muted tabular-nums">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="mt-auto pt-8 font-display text-lg font-semibold leading-tight tracking-tight">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-crema/70">{s.body}</p>
            </li>
          ))}
        </ul>

        <div className="mt-20">
          <h3 className="display text-h3">Custom pages we can add to your website</h3>
          <ul className="mt-6 flex flex-wrap gap-2.5">
            {customPages.map((c) => (
              <li key={c} className="chip">
                <span aria-hidden="true" className="text-ember">+</span>
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* How it works                                                        */
/* ------------------------------------------------------------------ */

export function Process() {
  const ref = useRef<HTMLOListElement>(null)
  const reduced = useReducedMotion()

  // The connecting line fills as the timeline scrolls through the viewport.
  useEffect(() => {
    if (reduced || !ref.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-progress]',
        { scaleX: 0, scaleY: 0 },
        { scaleX: 1, scaleY: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 75%', end: 'bottom 55%', scrub: true } },
      )
    }, ref.current)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section aria-labelledby="process-title" className="container-site py-24 md:py-32">
      <p className="label-mono text-ice">How it works</p>
      <RevealText as="h2" id="process-title" text="From first call to growing café." className="display mt-5 max-w-5xl text-h1" />
      <ol ref={ref} className="relative mt-16 grid gap-10 md:grid-cols-4 md:gap-8">
        {/* track + fill: vertical on mobile, horizontal on desktop */}
        <span aria-hidden="true" className="absolute bottom-2 left-[11px] top-2 w-px bg-crema/15 md:bottom-auto md:left-0 md:right-0 md:top-[11px] md:h-px md:w-auto" />
        <span
          aria-hidden="true"
          data-progress
          className="absolute bottom-2 left-[11px] top-2 w-px origin-top bg-ember md:bottom-auto md:left-0 md:right-0 md:top-[11px] md:h-px md:w-auto md:origin-left"
        />
        {steps.map((s, i) => (
          <li key={s.title} className="relative pl-12 md:pl-0 md:pt-12">
            <span aria-hidden="true" className="absolute left-0 top-0 flex h-6 w-6 items-center justify-center rounded-full border border-ember bg-espresso">
              <span className="h-2 w-2 rounded-full bg-ember" />
            </span>
            <p className="label-mono text-muted">Step {String(i + 1).padStart(2, '0')}</p>
            <h3 className="display mt-2 text-h3">{s.title}</h3>
            <p className="mt-3 text-crema/70">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */

export function Contact() {
  return (
    <section aria-labelledby="contact-title" className="relative overflow-hidden border-t border-crema/10 py-28 md:py-40">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(55% 60% at 50% 100%, rgb(255 106 43 / 0.22), transparent 70%)' }}
      />
      <div className="container-site relative text-center">
        <p className="label-mono text-ice">Let's talk</p>
        <RevealText
          as="h2"
          id="contact-title"
          text="Want this for your café?"
          className="display mx-auto mt-6 max-w-[14ch] text-[clamp(2.75rem,1rem+7vw,9rem)] leading-[0.92] tracking-[-0.05em]"
        />
        <div className="mt-12 flex flex-wrap justify-center gap-3">
          <MagneticButton>
            <a href={author.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-primary">
              WhatsApp me <span aria-hidden="true">↗</span>
              <span className="sr-only">(opens WhatsApp in a new tab)</span>
            </a>
          </MagneticButton>
          <a href={`mailto:${author.email}`} className="btn-secondary">
            Email
          </a>
          <a href={author.phoneHref} className="btn-secondary">
            Call
          </a>
        </div>
        <p className="mt-8 font-mono text-sm tracking-[0.06em] text-crema/85">
          <a href={author.phoneHref} className="hover:text-ember">
            {author.phoneDisplay}
          </a>
          <span aria-hidden="true" className="mx-3 text-muted">
            ·
          </span>
          <a href={`mailto:${author.email}`} className="break-all hover:text-ember">
            {author.email}
          </a>
        </p>
        <p className="mt-16 text-crema/70">
          <span className="font-display font-semibold text-crema">{author.name}</span> · {author.role} · {author.city}
          <br />
          <a
            href={author.portfolio}
            target="_blank"
            rel="noopener noreferrer"
            className="label-mono mt-3 inline-flex items-center gap-2 text-ember hover:text-crema"
          >
            See more work <span aria-hidden="true">↗</span>
            <span className="sr-only">(opens portfolio in a new tab)</span>
          </a>
        </p>
      </div>
    </section>
  )
}
