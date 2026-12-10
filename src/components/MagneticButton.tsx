import { useEffect, useRef, type ReactNode } from 'react'
import { gsap } from '../lib/gsap'
import { useIsTouch } from '../hooks/useIsTouch'
import { useReducedMotion } from '../hooks/useReducedMotion'

type Props = { children: ReactNode; strength?: number; className?: string }

/** Wrap a CTA so it pulls gently toward the cursor. No effect on touch or reduced motion. */
export function MagneticButton({ children, strength = 0.35, className = '' }: Props) {
  const ref = useRef<HTMLSpanElement>(null)
  const touch = useIsTouch()
  const reduced = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el || touch || reduced) return
    const inner = el.firstElementChild as HTMLElement | null
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' })

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      xTo(dx * strength)
      yTo(dy * strength)
      if (inner) gsap.to(inner, { x: dx * strength * 0.25, y: dy * strength * 0.25, duration: 0.6, ease: 'power3.out', overwrite: 'auto' })
    }
    const leave = () => {
      gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.35)', overwrite: 'auto' })
      if (inner) gsap.to(inner, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.35)', overwrite: 'auto' })
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      gsap.killTweensOf(el)
      if (inner) gsap.killTweensOf(inner)
      gsap.set(inner ? [el, inner] : el, { clearProps: 'transform' })
    }
  }, [touch, reduced, strength])

  return (
    <span ref={ref} className={`inline-block ${className}`}>
      {children}
    </span>
  )
}
