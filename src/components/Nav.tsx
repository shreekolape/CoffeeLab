import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { gsap } from '../lib/gsap'
import { navItems, site } from '../data/site'
import { useLenis } from '../hooks/useLenis'
import { prefersReducedMotion } from '../hooks/useReducedMotion'

function Logo() {
  return (
    <Link to="/" className="group flex items-baseline gap-2" aria-label="KOVA Coffee Lab, home">
      <span className="font-display text-xl font-extrabold tracking-tight text-crema">KOVA</span>
      <span className="h-1.5 w-1.5 translate-y-[-0.1em] rounded-full bg-ember transition-transform duration-500 ease-expo group-hover:scale-150" />
      <span className="label-mono hidden text-muted sm:inline">Coffee Lab</span>
    </Link>
  )
}

export function Nav() {
  const location = useLocation()
  const lenis = useLenis()
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const toggleRef = useRef<HTMLButtonElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)

  // Hide on scroll down, show on scroll up.
  useEffect(() => {
    let last = window.scrollY
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const y = window.scrollY
        const delta = y - last
        if (Math.abs(delta) > 6) {
          setHidden(delta > 0 && y > 160)
          last = y
        }
        setScrolled(y > 24)
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  // Route change: show nav, close the overlay.
  useEffect(() => {
    setHidden(false)
    setOpen(false)
  }, [location.pathname])

  // Build the overlay timeline once.
  useLayoutEffect(() => {
    const overlay = overlayRef.current
    if (!overlay) return
    overlay.inert = true
    const ctx = gsap.context(() => {
      tlRef.current = gsap
        .timeline({
          paused: true,
          onReverseComplete: () => gsap.set(overlay, { visibility: 'hidden' }),
        })
        .fromTo(overlay, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'expo.inOut' })
        .fromTo('[data-ov-link]', { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.07, ease: 'expo.out' }, '-=0.35')
        .fromTo('[data-ov-meta]', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.05 }, '-=0.7')
    }, overlay)
    return () => ctx.revert()
  }, [])

  // Open/close: animate, lock scroll, manage focus.
  useEffect(() => {
    const overlay = overlayRef.current
    const tl = tlRef.current
    if (!overlay || !tl) return
    overlay.inert = !open
    if (open) {
      lenis?.stop()
      document.documentElement.style.overflow = 'hidden'
      gsap.set(overlay, { visibility: 'visible' })
      if (prefersReducedMotion()) tl.progress(1).pause()
      else tl.timeScale(1).play()
      closeRef.current?.focus()
    } else {
      lenis?.start()
      document.documentElement.style.overflow = ''
      if (tl.progress() === 0) return
      if (prefersReducedMotion()) {
        tl.progress(0).pause()
        gsap.set(overlay, { visibility: 'hidden' })
      } else tl.timeScale(1.8).reverse()
    }
  }, [open, lenis])

  // Esc to close + focus trap while open.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
        return
      }
      if (e.key !== 'Tab' || !overlayRef.current) return
      const items = Array.from(overlayRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'))
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    // Close if resized up to desktop.
    const mql = window.matchMedia('(min-width: 768px)')
    const onMql = () => mql.matches && setOpen(false)
    document.addEventListener('keydown', onKey)
    mql.addEventListener('change', onMql)
    return () => {
      document.removeEventListener('keydown', onKey)
      mql.removeEventListener('change', onMql)
    }
  }, [open])

  return (
    <>
      <header
        onFocus={() => setHidden(false)}
        className={`fixed inset-x-0 top-0 z-nav transition-[transform,background-color,border-color] duration-500 ease-expo ${
          hidden && !open ? '-translate-y-full' : 'translate-y-0'
        } ${scrolled ? 'border-b border-crema/5 bg-espresso/75 backdrop-blur-md' : 'border-b border-transparent'}`}
      >
        <nav aria-label="Main" className="container-site flex h-[var(--nav-h)] items-center justify-between">
          <Logo />

          <ul className="hidden items-center gap-8 md:flex lg:gap-10">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end
                  className={({ isActive }) =>
                    `group relative block py-2 font-mono text-label font-medium uppercase transition-colors duration-300 ${
                      isActive ? 'text-crema' : 'text-crema/65 hover:text-crema'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {item.label}
                      {item.accent && (
                        <span aria-hidden="true" className="ml-1.5 text-ember">
                          ✦
                        </span>
                      )}
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 bottom-0.5 h-px origin-left bg-ember transition-transform duration-500 ease-expo ${
                          isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                        }`}
                      />
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>

          <button
            ref={toggleRef}
            type="button"
            className="label-mono flex items-center gap-3 py-2 text-crema md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(true)}
          >
            Menu
            <span aria-hidden="true" className="flex w-6 flex-col gap-1.5">
              <span className="h-px w-full bg-crema" />
              <span className="h-px w-2/3 self-end bg-ember" />
            </span>
          </button>
        </nav>
      </header>

      {/* Mobile overlay */}
      <div
        ref={overlayRef}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        className="invisible fixed inset-0 z-overlay flex flex-col bg-espresso md:hidden"
      >
        <div className="container-site flex h-[var(--nav-h)] items-center justify-between">
          <span data-ov-meta>
            <Logo />
          </span>
          <button
            ref={closeRef}
            type="button"
            data-ov-meta
            className="label-mono flex items-center gap-3 py-2 text-crema"
            onClick={() => {
              setOpen(false)
              toggleRef.current?.focus()
            }}
          >
            Close
            <span aria-hidden="true" className="relative h-4 w-4">
              <span className="absolute left-0 top-1/2 h-px w-full rotate-45 bg-crema" />
              <span className="absolute left-0 top-1/2 h-px w-full -rotate-45 bg-ember" />
            </span>
          </button>
        </div>

        <ul className="container-site flex flex-1 flex-col justify-center gap-2">
          {navItems.map((item, i) => (
            <li key={item.to} className="overflow-hidden">
              <NavLink
                to={item.to}
                end
                data-ov-link
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-baseline gap-4 py-1 font-display text-[clamp(2.5rem,11vw,4.5rem)] font-extrabold leading-[1.05] tracking-tight ${
                    isActive ? 'text-ember' : 'text-crema'
                  }`
                }
              >
                <span className="label-mono w-6 text-muted">0{i + 1}</span>
                <span>
                  {item.accent ? 'For Owners' : item.label}
                  {item.accent && (
                    <span aria-hidden="true" className="ml-2 text-[0.5em] text-ember">
                      ✦
                    </span>
                  )}
                </span>
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="container-site flex flex-col gap-1 pb-8 pt-6">
          <p data-ov-meta className="label-mono text-muted">
            {site.address.line1}, {site.address.line2}
          </p>
          <p data-ov-meta className="label-mono text-ice">
            Open daily · 8 AM – 11 PM
          </p>
        </div>
      </div>
    </>
  )
}
