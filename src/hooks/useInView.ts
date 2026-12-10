import { useEffect, useState, type RefObject } from 'react'

/** True while `ref` is on screen. With `once`, stays true after the first time. */
export function useInView(ref: RefObject<Element>, { once = false, threshold = 0.35 } = {}): boolean {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          if (once) io.disconnect()
        } else if (!once) setInView(false)
      },
      { threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, once, threshold])
  return inView
}
