import { createElement, useEffect, useRef, type ElementType } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { usePageReady } from '../context/AppState'
import { prefersReducedMotion } from '../hooks/useReducedMotion'

type Props = {
  text: string
  as?: ElementType
  className?: string
  /** 'scroll' waits until the element enters the viewport; 'mount' plays as soon as the page is visible. */
  trigger?: 'scroll' | 'mount'
  delay?: number
  stagger?: number
  id?: string
}

/**
 * Masked, line-by-line heading reveal. Words render visible in plain HTML; GSAP
 * only hides them right before it animates them in, so the text stays readable
 * when JavaScript or animation fails.
 */
export function RevealText({ text, as = 'h2', className, trigger = 'scroll', delay = 0, stagger = 0.09, id }: Props) {
  const ref = useRef<HTMLElement>(null)
  const ready = usePageReady()
  const words = text.split(' ')

  useEffect(() => {
    const el = ref.current
    if (!el || !ready || prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      const inners = Array.from(el.querySelectorAll<HTMLElement>('.reveal-inner'))
      // Group words into visual lines by their vertical position.
      const tops: number[] = []
      const lineOf = inners.map((w) => {
        const top = Math.round(w.parentElement!.offsetTop)
        let i = tops.findIndex((t) => Math.abs(t - top) < 4)
        if (i === -1) {
          tops.push(top)
          i = tops.length - 1
        }
        return i
      })

      const tween = gsap.from(inners, {
        yPercent: 115,
        duration: 1.15,
        ease: 'expo.out',
        delay: (i: number) => delay + lineOf[i] * stagger + (i % 6) * 0.012,
        paused: trigger === 'scroll',
      })

      if (trigger === 'scroll') {
        const st = ScrollTrigger.create({
          trigger: el,
          start: 'top 90%',
          once: true,
          onEnter: () => tween.play(),
        })
        // Never strand text: if the trigger point can't be reached, just show it.
        if (st.start > ScrollTrigger.maxScroll(window) - 1) tween.play()
      }
    }, el)

    return () => ctx.revert()
  }, [ready, text, trigger, delay, stagger])

  return createElement(
    as,
    { ref, className, id },
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <span key={i}>
            <span className="reveal-mask">
              <span className="reveal-inner">{word}</span>
            </span>
            {i < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </>,
  )
}
