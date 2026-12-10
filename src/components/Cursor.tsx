import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'
import { useIsTouch } from '../hooks/useIsTouch'
import { useReducedMotion } from '../hooks/useReducedMotion'

type Mode = 'default' | 'link' | 'view'

const INTERACTIVE = 'a, button, [role="button"], label, select, summary, [data-cursor]'

/** Crema dot + lagging ring. Grows over links, shows VIEW over [data-cursor="view"]. Desktop only. */
export function Cursor() {
  const touch = useIsTouch()
  const reduced = useReducedMotion()
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<Mode>('default')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (touch) return
    const dot = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring) return
    document.documentElement.classList.add('has-custom-cursor')

    gsap.set([dot, ring], { xPercent: -50, yPercent: -50 })
    const lag = reduced ? 0.01 : 0.45
    const dx = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3.out' })
    const dy = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3.out' })
    const rx = gsap.quickTo(ring, 'x', { duration: lag, ease: 'power3.out' })
    const ry = gsap.quickTo(ring, 'y', { duration: lag, ease: 'power3.out' })

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      dx(e.clientX)
      dy(e.clientY)
      rx(e.clientX)
      ry(e.clientY)
      setVisible(true)
    }
    const over = (e: PointerEvent) => {
      const target = (e.target as Element | null)?.closest?.(INTERACTIVE)
      if (!target) return setMode('default')
      setMode(target.getAttribute('data-cursor') === 'view' ? 'view' : 'link')
    }
    const hide = () => setVisible(false)

    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', over, { passive: true })
    document.documentElement.addEventListener('pointerleave', hide)
    window.addEventListener('blur', hide)
    return () => {
      document.documentElement.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', hide)
      window.removeEventListener('blur', hide)
    }
  }, [touch, reduced])

  if (touch) return null

  const ringState =
    mode === 'view'
      ? 'scale-[2.4] border-ember bg-ember'
      : mode === 'link'
        ? 'scale-[1.7] border-crema/70 bg-crema/10'
        : 'scale-100 border-crema/40'

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-cursor transition-opacity duration-300 ${visible ? 'opacity-100' : 'opacity-0'}`}
    >
      <div ref={ringRef} className="fixed left-0 top-0">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-full border transition-[transform,background-color,border-color] duration-500 ease-expo ${ringState}`}
        >
          <span
            className={`font-mono text-[5px] font-medium tracking-[0.15em] text-espresso transition-opacity duration-300 ${mode === 'view' ? 'opacity-100' : 'opacity-0'}`}
          >
            VIEW
          </span>
        </div>
      </div>
      <div
        ref={dotRef}
        className={`fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-crema transition-opacity duration-200 ${mode === 'view' ? 'opacity-0' : 'opacity-100'}`}
      />
    </div>
  )
}
