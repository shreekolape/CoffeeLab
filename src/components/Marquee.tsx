import { useEffect, useRef, type MutableRefObject } from 'react'
import { gsap } from '../lib/gsap'

type Props = {
  items: string[]
  /** 1 = moves left, -1 = moves right */
  direction?: 1 | -1
  /** Base speed in px/s */
  speed?: number
  /** Shared, decaying scroll-velocity boost (0..n) */
  boost: MutableRefObject<number>
  /** Animate at all (false for reduced motion) */
  running: boolean
  className?: string
}

/** Endless row: two identical copies translate on the GSAP ticker and wrap seamlessly. */
export function Marquee({ items, direction = 1, speed = 60, boost, running, className = '' }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const track = trackRef.current
    const copy = copyRef.current
    if (!root || !track || !copy || !running) return

    let width = copy.offsetWidth
    let x = direction === 1 ? 0 : -width
    let visible = true
    let smoothBoost = 0

    const ro = new ResizeObserver(() => {
      width = copy.offsetWidth
    })
    ro.observe(copy)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
    })
    io.observe(root)

    const tick = (_time: number, deltaMs: number) => {
      if (!visible || !width) return
      smoothBoost += (boost.current - smoothBoost) * 0.1
      const dt = Math.min(deltaMs, 50) / 1000
      x -= direction * speed * (1 + smoothBoost) * dt
      if (x <= -width) x += width
      if (x > 0) x -= width
      track.style.transform = `translate3d(${x}px,0,0)`
    }
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      ro.disconnect()
      io.disconnect()
    }
  }, [direction, speed, boost, running])

  // Repeat the list so one copy is always wider than the screen.
  const row = [...items, ...items, ...items]
  const renderCopy = (hidden: boolean) => (
    <div ref={hidden ? undefined : copyRef} className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {row.map((item, i) => (
        <span key={i} className="flex items-center whitespace-nowrap">
          <span className="px-[0.55em]">{item}</span>
          <span aria-hidden="true" className="inline-block h-[0.22em] w-[0.22em] rotate-45 bg-ember" />
        </span>
      ))}
    </div>
  )

  return (
    <div ref={rootRef} className={`overflow-hidden ${className}`}>
      <div ref={trackRef} className="flex w-max will-change-transform">
        {renderCopy(false)}
        {renderCopy(true)}
      </div>
    </div>
  )
}
