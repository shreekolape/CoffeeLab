import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useInView } from '../../hooks/useInView'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { regulars } from '../../data/owners'

/* ------------------------------------------------------------------ */
/* Shared                                                              */
/* ------------------------------------------------------------------ */

/** Reveals steps one by one once `start` is true. `instant` shows everything (reduced motion). */
function useSequence(delays: number[], start: boolean, instant: boolean) {
  const [n, setN] = useState(0)
  const [run, setRun] = useState(0)
  useEffect(() => {
    if (!start) return
    if (instant) {
      setN(delays.length)
      return
    }
    setN(0)
    const timers: number[] = []
    let t = 0
    delays.forEach((d, i) => {
      t += d
      timers.push(window.setTimeout(() => setN(i + 1), t))
    })
    return () => timers.forEach((id) => window.clearTimeout(id))
    // `delays` is derived from module constants, so it is intentionally not a dependency.
  }, [start, instant, run])
  return { n, done: n >= delays.length, replay: () => setRun((r) => r + 1) }
}

const pop = { animation: 'kova-pop 0.45s cubic-bezier(0.16,1,0.3,1) both' }

function Typing() {
  return (
    <div style={pop} className="mr-auto flex w-max items-center gap-1 rounded-2xl rounded-bl-md bg-[#2A211C] px-4 py-3" aria-label="typing">
      {[0, 1, 2].map((i) => (
        <span key={i} className="h-1.5 w-1.5 rounded-full bg-crema" style={{ animation: `kova-typing 1s ease-in-out ${i * 0.15}s infinite` }} />
      ))}
    </div>
  )
}

function Bubble({ out, time, children }: { out?: boolean; time: string; children: ReactNode }) {
  return (
    <div
      style={pop}
      className={`max-w-[84%] rounded-2xl px-3.5 pb-1.5 pt-2.5 text-[13px] leading-snug text-crema shadow-sm ${
        out ? 'ml-auto rounded-br-md bg-[#1F4D3E]' : 'mr-auto rounded-bl-md bg-[#2A211C]'
      }`}
    >
      {children}
      <span className="mt-1 flex items-center justify-end gap-1 font-mono text-[9.5px] text-crema/50">
        {time}
        {out && <span className="text-ice">✓✓</span>}
      </span>
    </div>
  )
}

function Phone({ name, status, children, label }: { name: string; status: string; children: ReactNode; label: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className="relative mx-auto flex h-[560px] w-full max-w-[340px] flex-col overflow-hidden rounded-[2.5rem] border border-crema/15 bg-[#0D0A08] p-2 shadow-[0_40px_120px_-30px_rgb(255_106_43/0.35)]"
    >
      <div className="flex flex-1 flex-col overflow-hidden rounded-[2rem] bg-[#15100D]" aria-hidden="true">
        <div className="flex items-center gap-3 border-b border-crema/10 bg-[#1B1411] px-4 pb-3 pt-5">
          <span className="text-crema/60">‹</span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ember font-display text-sm font-extrabold text-espresso">K</span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-crema">{name}</p>
            <p className="truncate text-[11px] text-ice/80">{status}</p>
          </div>
        </div>
        <div
          className="flex flex-1 flex-col justify-end gap-2 overflow-hidden p-3"
          style={{ backgroundImage: 'radial-gradient(rgb(243 231 217 / 0.035) 1px, transparent 1px)', backgroundSize: '14px 14px' }}
        >
          {children}
        </div>
        <div className="flex items-center gap-2 border-t border-crema/10 px-3 py-3">
          <span className="flex-1 rounded-full bg-[#221A16] px-4 py-2 text-xs text-crema/60">Message</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1F4D3E] text-xs text-crema">●</span>
        </div>
      </div>
    </div>
  )
}

function Replay({ onClick, show }: { onClick: () => void; show: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`label-mono mx-auto mt-5 flex items-center gap-2 text-muted transition-opacity hover:text-crema ${show ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      tabIndex={show ? 0 : -1}
    >
      <span aria-hidden="true">↻</span> Replay
    </button>
  )
}

/* ------------------------------------------------------------------ */
/* Phase 2 · WhatsApp ordering chat                                    */
/* ------------------------------------------------------------------ */

type ChatStep = { kind: 'out' | 'in' | 'typing'; delay: number; node?: ReactNode; time?: string }

const CHAT: ChatStep[] = [
  { kind: 'out', delay: 500, time: '4:12 PM', node: '2 cold brew and 1 pesto paneer sandwich, pickup at 5' },
  { kind: 'typing', delay: 800 },
  {
    kind: 'in',
    delay: 1500,
    time: '4:12 PM',
    node: (
      <>
        <p>Got it! Here's your order:</p>
        <div className="mt-2 space-y-1 rounded-xl bg-black/20 p-2.5 font-mono text-[11px]">
          <p className="flex justify-between gap-3">
            <span>2 × Cold Brew 18</span>
            <span>₹480</span>
          </p>
          <p className="flex justify-between gap-3">
            <span>1 × Pesto Paneer Sandwich</span>
            <span>₹240</span>
          </p>
          <p className="flex justify-between gap-3 border-t border-crema/15 pt-1 font-medium text-crema">
            <span>Total</span>
            <span>₹720</span>
          </p>
        </div>
        <p className="mt-2">Pickup at 5:00 PM. Shall I send the payment link?</p>
      </>
    ),
  },
  {
    kind: 'in',
    delay: 900,
    time: '4:12 PM',
    node: (
      <div className="min-w-[180px]">
        <span className="flex items-center justify-center gap-2 rounded-xl bg-ember px-3 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-espresso">
          Pay ₹720 via UPI
        </span>
        <p className="mt-1.5 text-center text-[10.5px] text-crema/55">Secure UPI link · GPay, PhonePe, Paytm</p>
      </div>
    ),
  },
  { kind: 'out', delay: 1600, time: '4:13 PM', node: 'done 👍' },
  { kind: 'typing', delay: 700 },
  { kind: 'in', delay: 1300, time: '4:13 PM', node: 'Order #1042 confirmed. Ready at 5:00 PM ☕' },
]

export function ChatMockup() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true })
  const reduced = useReducedMotion()
  const { n, done, replay } = useSequence(
    CHAT.map((s) => s.delay),
    inView,
    reduced,
  )
  const shown = CHAT.slice(0, n)
  const typing = shown[shown.length - 1]?.kind === 'typing'

  return (
    <div ref={ref}>
      <Phone
        name="KOVA Coffee Lab"
        status={typing ? 'typing…' : 'AI assistant · online'}
        label="Mockup: a customer orders 2 cold brews and a pesto paneer sandwich on WhatsApp; the AI agent confirms ₹720, sends a UPI link and confirms order #1042 for 5 PM."
      >
        {shown.map((s, i) =>
          s.kind === 'typing' ? null : (
            <Bubble key={i} out={s.kind === 'out'} time={s.time!}>
              {s.node}
            </Bubble>
          ),
        )}
        {typing && <Typing />}
      </Phone>
      <Replay onClick={replay} show={done && !reduced} />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Phase 4 · 9 PM owner summary                                        */
/* ------------------------------------------------------------------ */

const SUMMARY_LINES: ReactNode[] = [
  <strong key="t" className="font-semibold">
    📊 KOVA · Today
  </strong>,
  <>
    Orders: <b>86</b> · Revenue: <b>₹24,350</b>
  </>,
  <>
    Top item: <b>Cold Brew 18</b> (31 sold)
  </>,
  <>
    Busiest hour: <b>6–7 PM</b>
  </>,
  <>
    {regulars.summaryLine.icon} {regulars.summaryLine.label}: <b>{regulars.summaryLine.value}</b>
  </>,
  <>
    ⚠️ Low stock: <b>oat milk, croissants</b>
  </>,
  <>
    Pending payments: <b>₹1,200</b>
  </>,
]

export function SummaryMockup() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true })
  const reduced = useReducedMotion()
  const delays = [500, 900, ...SUMMARY_LINES.slice(1).map(() => 520)]
  const { n, done, replay } = useSequence(delays, inView, reduced)
  // step 0 = typing, step 1 = bubble with first line, then one line per step
  const lines = Math.max(0, n - 1)

  return (
    <div ref={ref} className="relative">
      <span className="absolute -top-3 right-4 z-10 rounded-full border border-ice/30 bg-espresso px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ice">
        Sample data
      </span>
      <Phone
        name="KOVA Assistant"
        status="Daily report · 9:00 PM"
        label={`Mockup (sample data): a 9 PM WhatsApp summary. 86 orders, ₹24,350 revenue, top item Cold Brew 18 with 31 sold, busiest hour 6–7 PM, ${regulars.summaryLine.value} regulars back today, low stock on oat milk and croissants, ₹1,200 pending payments.`}
      >
        <span className="mx-auto mb-2 rounded-full bg-crema/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-crema/60">Today</span>
        {n === 1 && <Typing />}
        {lines > 0 && (
          <Bubble time="9:00 PM">
            <div className="space-y-1.5">
              {SUMMARY_LINES.slice(0, lines).map((l, i) => (
                <p key={i} style={pop} className={i === 0 ? 'mb-1 text-[14px]' : ''}>
                  {l}
                </p>
              ))}
            </div>
            <p className="mt-2 border-t border-crema/10 pt-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ice/70">Sample data</p>
          </Bubble>
        )}
      </Phone>
      <Replay onClick={replay} show={done && !reduced} />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Phase 3 · Live orders kanban                                        */
/* ------------------------------------------------------------------ */

type Order = { id: number; col: 0 | 1 | 2; items: string; pickup: string; channel: string; leaving?: boolean }

const POOL = [
  ['2× Cold Brew 18', 'WhatsApp'],
  ['1× Cortado · 1× Croissant', 'Counter'],
  ['3× Cutting Masala Chai', 'WhatsApp'],
  ['1× Altitude Flat White', 'Website'],
  ['2× Espresso Tonic', 'WhatsApp'],
  ['1× Pesto Paneer · 1× Iced Kaapi', 'Counter'],
  ['1× Basque Cheesecake', 'WhatsApp'],
  ['2× Cappuccino', 'Website'],
] as const

const COLS = ['New', 'Preparing', 'Ready'] as const
const CARD_H = 86
const GAP = 10

const makeOrder = (id: number, col: Order['col']): Order => {
  const [items, channel] = POOL[id % POOL.length]
  const mins = 10 + ((id * 7) % 50)
  return { id, col, items, channel, pickup: `5:${String(mins).padStart(2, '0')} PM` }
}

const INITIAL: Order[] = [makeOrder(1040, 2), makeOrder(1041, 1), makeOrder(1042, 1), makeOrder(1043, 0), makeOrder(1044, 0)]

export function KanbanMockup() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { threshold: 0.3 })
  const reduced = useReducedMotion()
  const [orders, setOrders] = useState<Order[]>(INITIAL)
  const [toast, setToast] = useState<number | null>(null)
  const [served, setServed] = useState(38)
  const phase = useRef(0)
  const ordersRef = useRef(orders)
  ordersRef.current = orders

  useEffect(() => {
    if (!inView || reduced) return
    const timers: number[] = []
    const commit = (next: Order[]) => {
      ordersRef.current = next
      setOrders(next)
    }
    // Alternates: Preparing → Ready (+ toast), then New → Preparing (+ a fresh order).
    const tick = () => {
      let next = ordersRef.current
      const oldest = (col: number) => next.filter((o) => o.col === col && !o.leaving).sort((a, b) => a.id - b.id)[0]
      if (phase.current === 0) {
        const o = oldest(1)
        if (o) {
          next = next.map((x) => (x.id === o.id ? { ...x, col: 2 as const } : x))
          setToast(o.id)
          setServed((s) => s + 1)
          timers.push(window.setTimeout(() => setToast(null), 1900))
          const ready = next.filter((x) => x.col === 2 && !x.leaving).sort((a, b) => a.id - b.id)
          if (ready.length > 2) {
            const gone = ready[0].id
            next = next.map((x) => (x.id === gone ? { ...x, leaving: true } : x))
            timers.push(window.setTimeout(() => commit(ordersRef.current.filter((x) => x.id !== gone)), 700))
          }
        }
      } else {
        const o = oldest(0)
        if (o) next = next.map((x) => (x.id === o.id ? { ...x, col: 1 as const } : x))
        next = [...next, makeOrder(Math.max(...next.map((x) => x.id)) + 1, 0)]
      }
      phase.current = 1 - phase.current
      commit(next)
    }
    const id = window.setInterval(tick, 1800)
    return () => {
      window.clearInterval(id)
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [inView, reduced])

  const rowOf = (o: Order) =>
    orders
      .filter((x) => x.col === o.col && !x.leaving)
      .sort((a, b) => a.id - b.id)
      .findIndex((x) => x.id === o.id)

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Mockup: a live orders board with New, Preparing and Ready columns. Orders move across automatically and a toast confirms the customer was notified on WhatsApp."
      className="relative w-full overflow-hidden rounded-[1.75rem] border border-crema/15 bg-[#120D0B] p-3 pb-16 shadow-[0_40px_120px_-30px_rgb(255_106_43/0.3)] sm:p-4 sm:pb-16"
    >
      <div aria-hidden="true">
        <div className="mb-4 flex items-center justify-between gap-3 px-1">
          <p className="flex items-center gap-2 text-sm font-semibold text-crema">
            <span className="relative flex h-2 w-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-ember opacity-60" />
              <span className="relative h-2 w-2 rounded-full bg-ember" />
            </span>
            Live orders
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted tabular-nums">Today · {served} served</p>
        </div>

        <div className="relative" style={{ height: 26 + 3 * (CARD_H + GAP) }}>
          <div className="grid grid-cols-3 gap-2.5">
            {COLS.map((c, i) => (
              <div key={c} className="flex items-center justify-between rounded-lg bg-crema/[0.04] px-2.5 py-1.5">
                <span className={`font-mono text-[10px] uppercase tracking-[0.12em] ${i === 2 ? 'text-ember' : 'text-crema/70'}`}>{c}</span>
                <span className="font-mono text-[10px] text-muted tabular-nums">{orders.filter((o) => o.col === i && !o.leaving).length}</span>
              </div>
            ))}
          </div>
          {orders.map((o) => {
            const row = o.leaving ? 2 : Math.max(0, rowOf(o))
            return (
              <div
                key={o.id}
                className={`absolute left-0 top-0 rounded-xl border bg-roast p-2.5 transition-[transform,opacity,border-color] duration-700 ease-expo ${
                  o.col === 2 ? 'border-ember/50' : 'border-crema/10'
                }`}
                style={{
                  width: `calc((100% - ${GAP * 2}px) / 3)`,
                  height: CARD_H,
                  transform: `translate(calc(${o.col} * (100% + ${GAP}px)), ${34 + row * (CARD_H + GAP) + (o.leaving ? 30 : 0)}px)`,
                  opacity: o.leaving ? 0 : 1,
                  // Opacity-only: a transform keyframe would override the positioning transform.
                  animation: o.id > 1044 ? 'kova-fade 0.6s ease-out both' : undefined,
                }}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[11px] font-medium text-crema">#{o.id}</span>
                  <span className="hidden font-mono text-[9.5px] text-ice sm:inline">{o.pickup}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-crema/75">{o.items}</p>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-muted">{o.col === 2 ? 'Ready ✓' : o.channel}</p>
              </div>
            )
          })}
        </div>

        <div
          className={`pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-crema px-4 py-2 text-xs font-medium text-espresso shadow-xl transition-all duration-500 ease-expo ${
            toast ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`}
        >
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#1F4D3E] text-[9px] text-crema">✓</span>
          Customer notified on WhatsApp{toast ? ` · #${toast}` : ''}
        </div>
      </div>
    </div>
  )
}
