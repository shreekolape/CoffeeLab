import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { readStore, writeStore } from '../lib/storage'

const BEST_KEY = 'kova-beans-best'
const LIVES = 3
type Bean = { x: number; y: number; vy: number; rot: number; vr: number; hot: boolean }
type Status = 'idle' | 'playing' | 'over'

/** "Catch the Beans": move the cup (arrows, mouse or touch) to catch falling beans. 3 misses and it's over. */
export function CatchTheBeans() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(LIVES)
  const [best, setBest] = useState(() => Number(readStore(BEST_KEY)) || 0)
  const g = useRef({ beans: [] as Bean[], cup: 0.5, target: 0.5, left: false, right: false, spawn: 0, score: 0, lives: LIVES, w: 0, h: 0 })

  const draw = useCallback(() => {
    const c = canvasRef.current
    const ctx = c?.getContext('2d')
    const s = g.current
    if (!c || !ctx || !s.w) return
    const bg = ctx.createLinearGradient(0, 0, 0, s.h)
    bg.addColorStop(0, '#120D0B')
    bg.addColorStop(1, '#1F150F')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, s.w, s.h)
    // beans
    for (const b of s.beans) {
      ctx.save()
      ctx.translate(b.x * s.w, b.y)
      ctx.rotate(b.rot)
      ctx.fillStyle = b.hot ? '#FF6A2B' : '#6B3A1F'
      ctx.beginPath()
      ctx.ellipse(0, 0, 7, 10, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = b.hot ? '#FFD0B5' : '#2A140A'
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.moveTo(0, -8)
      ctx.quadraticCurveTo(3, 0, 0, 8)
      ctx.stroke()
      ctx.restore()
    }
    // cup
    const cx = s.cup * s.w
    const top = s.h - 52
    ctx.fillStyle = '#F3E7D9'
    ctx.beginPath()
    ctx.moveTo(cx - 34, top)
    ctx.lineTo(cx + 34, top)
    ctx.lineTo(cx + 26, top + 38)
    ctx.lineTo(cx - 26, top + 38)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = '#F3E7D9'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.arc(cx + 34, top + 16, 9, -Math.PI / 2, Math.PI / 2)
    ctx.stroke()
    ctx.fillStyle = '#4A2817'
    ctx.fillRect(cx - 31, top + 1, 62, 6)
    ctx.fillStyle = 'rgba(243,231,217,0.12)'
    ctx.fillRect(cx - 44, top + 42, 88, 4)
  }, [])

  // Keep the canvas sharp and sized to its box.
  useEffect(() => {
    const c = canvasRef.current
    if (!c) return
    const ro = new ResizeObserver(() => {
      const r = c.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      c.width = r.width * dpr
      c.height = r.height * dpr
      g.current.w = r.width
      g.current.h = r.height
      c.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw()
    })
    ro.observe(c)
    return () => ro.disconnect()
  }, [draw])

  const start = () => {
    Object.assign(g.current, { beans: [], spawn: 0, score: 0, lives: LIVES, cup: 0.5, target: 0.5 })
    setScore(0)
    setLives(LIVES)
    setStatus('playing')
    canvasRef.current?.parentElement?.focus()
  }

  // Game loop (only while playing).
  useEffect(() => {
    if (status !== 'playing') return
    let raf = 0
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const s = g.current
      if (s.left) s.target = Math.max(0.06, s.target - 1.5 * dt)
      if (s.right) s.target = Math.min(0.94, s.target + 1.5 * dt)
      s.cup += (s.target - s.cup) * Math.min(1, dt * 14)
      s.spawn -= dt
      if (s.spawn <= 0) {
        s.spawn = Math.max(0.32, 0.9 - s.score * 0.012)
        s.beans.push({ x: 0.05 + Math.random() * 0.9, y: -14, vy: 130 + s.score * 3 + Math.random() * 60, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 6, hot: Math.random() < 0.12 })
      }
      const cupTop = s.h - 52
      const half = 40 / s.w
      s.beans = s.beans.filter((b) => {
        b.y += b.vy * dt
        b.rot += b.vr * dt
        if (b.y >= cupTop && b.y <= cupTop + 20 && Math.abs(b.x - s.cup) < half) {
          s.score += b.hot ? 3 : 1
          setScore(s.score)
          return false
        }
        if (b.y > s.h + 16) {
          s.lives -= 1
          setLives(s.lives)
          return false
        }
        return true
      })
      draw()
      if (s.lives <= 0) {
        setStatus('over')
        setBest((prev) => {
          const next = Math.max(prev, s.score)
          writeStore(BEST_KEY, String(next))
          return next
        })
        return
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [status, draw])

  const key = (down: boolean) => (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      g.current[e.key === 'ArrowLeft' ? 'left' : 'right'] = down
    } else if (down && (e.key === ' ' || e.key === 'Enter') && status !== 'playing') {
      e.preventDefault()
      start()
    }
  }
  const point = (e: PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect()
    g.current.target = Math.min(0.94, Math.max(0.06, (e.clientX - r.left) / r.width))
  }

  return (
    <div className="w-full max-w-2xl">
      <div className="mb-3 flex items-center justify-between font-mono text-label uppercase tracking-[0.14em]">
        <span className="text-crema">
          Score <span className="tabular-nums text-ember">{score}</span>
        </span>
        <span className="text-muted" aria-label={`${lives} lives left`}>
          {Array.from({ length: LIVES }, (_, i) => (
            <span key={i} className={i < lives ? 'text-ember' : 'opacity-30'}>
              ●
            </span>
          ))}
        </span>
        <span className="text-muted">
          Best <span className="tabular-nums text-crema">{best}</span>
        </span>
      </div>
      <div
        tabIndex={0}
        role="group"
        aria-label="Catch the Beans game. Use the left and right arrow keys, the mouse or touch to move the cup. Press Enter to start."
        onKeyDown={key(true)}
        onKeyUp={key(false)}
        className="relative overflow-hidden rounded-[1.5rem] border border-crema/15 outline-none focus-visible:ring-2 focus-visible:ring-ember"
      >
        <canvas
          ref={canvasRef}
          onPointerMove={point}
          onPointerDown={point}
          className="block h-[300px] w-full sm:h-[340px]"
          style={{ touchAction: status === 'playing' ? 'none' : 'auto' }}
        />
        {status !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-espresso/70 text-center backdrop-blur-[2px]">
            <p className="display text-h3">{status === 'over' ? `Game over · ${score}` : 'Catch the Beans'}</p>
            <p className="max-w-xs text-sm text-crema/70">
              {status === 'over' ? (score >= best && score > 0 ? 'New best!' : 'Three beans got away.') : 'Arrows, mouse or touch. Ember beans are worth 3.'}
            </p>
            <button type="button" onClick={start} className="btn-primary">
              {status === 'over' ? 'Restart' : 'Start'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
