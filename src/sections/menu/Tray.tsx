import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from '../../lib/gsap'
import { useTray } from '../../context/Tray'
import { menuById } from '../../data/menu'
import { useFocusTrap } from '../../hooks/useFocusTrap'
import { prefersReducedMotion } from '../../hooks/useReducedMotion'
import { Price } from '../../components/Price'

function TrayIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 14h18l-2 5H5l-2-5Z" />
      <path d="M7 14V9a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v5" />
      <path d="M10 4c0 1 1 1 1 2M14 4c0 1 1 1 1 2" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  )
}

/** Floating tray pill (bottom-right). Bounces whenever something is added. */
export function TrayButton({ onOpen, expanded }: { onOpen: () => void; expanded: boolean }) {
  const { count, total, addTick } = useTray()
  const ref = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!addTick || !ref.current || prefersReducedMotion()) return
    gsap
      .timeline()
      .to(ref.current, { y: -10, scale: 1.08, duration: 0.18, ease: 'power2.out' })
      .to(ref.current, { y: 0, scale: 1, duration: 0.9, ease: 'elastic.out(1, 0.35)' })
  }, [addTick])

  return (
    <button
      ref={ref}
      type="button"
      data-tray-button
      onClick={onOpen}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      aria-controls="tray-panel"
      aria-label={`Open tray: ${count} ${count === 1 ? 'item' : 'items'}, ₹${total}`}
      className="fixed bottom-16 right-3 z-badge flex items-center gap-3 rounded-full bg-crema py-2.5 pl-4 pr-2.5 text-espresso shadow-2xl shadow-black/50 transition-colors hover:bg-ember sm:bottom-4 sm:right-4"
    >
      <TrayIcon />
      <span className="font-mono text-label font-medium uppercase tracking-[0.12em]">Tray</span>
      <Price value={total} className="font-display text-sm font-bold" />
      <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-espresso px-2 font-mono text-xs font-medium text-crema tabular-nums">
        {count}
      </span>
    </button>
  )
}

/** Slide-over panel with quantities, total and the locked WhatsApp ordering button. */
export function TrayPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lines, total, count, setQty, clear } = useTray()
  const panelRef = useRef<HTMLDivElement>(null)
  const [lockedOpen, setLockedOpen] = useState(false)
  const titleId = useId()
  const lockId = useId()

  useFocusTrap(panelRef, open, onClose)

  useEffect(() => {
    if (panelRef.current) panelRef.current.inert = !open
    if (!open) setLockedOpen(false)
  }, [open])

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-overlay bg-espresso/70 backdrop-blur-sm transition-opacity duration-500 ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      />
      <div
        ref={panelRef}
        id="tray-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        // Visibility flips instantly on open (so focus can land) but waits for the slide-out on close.
        className={`fixed inset-y-0 right-0 z-overlay flex w-full max-w-[440px] flex-col border-l border-crema/10 bg-roast shadow-2xl duration-700 ease-expo ${
          open ? 'visible translate-x-0 transition-transform' : 'invisible translate-x-full transition-[transform,visibility]'
        }`}
      >
        <header className="flex items-center justify-between border-b border-crema/10 px-6 py-5">
          <div>
            <h2 id={titleId} className="font-display text-h3 font-bold">
              Your tray
            </h2>
            <p className="label-mono mt-1 text-muted">
              {count} {count === 1 ? 'item' : 'items'} · demo order
            </p>
          </div>
          <button type="button" onClick={onClose} className="label-mono flex items-center gap-2 rounded-full border border-crema/15 px-4 py-2 hover:border-crema">
            Close <span aria-hidden="true">✕</span>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6" data-lenis-prevent>
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 py-16 text-center">
              <TrayIcon className="h-10 w-10 text-muted" />
              <p className="text-crema/70">Your tray is empty. Add something from the menu.</p>
            </div>
          ) : (
            <ul className="divide-y divide-crema/10">
              {lines.map(({ id, qty }) => {
                const item = menuById[id]
                if (!item) return null
                return (
                  <li key={id} className="flex items-center gap-4 py-5">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-crema">{item.name}</p>
                      <p className="mt-0.5 text-sm text-muted">
                        <Price value={item.price} /> each
                      </p>
                    </div>
                    <div className="flex items-center rounded-full border border-crema/15" role="group" aria-label={`Quantity of ${item.name}`}>
                      <button
                        type="button"
                        onClick={() => setQty(id, qty - 1)}
                        className="flex h-9 w-9 items-center justify-center rounded-full text-lg hover:bg-crema/10"
                        aria-label={qty === 1 ? `Remove ${item.name}` : `One less ${item.name}`}
                      >
                        −
                      </button>
                      <span className="w-7 text-center font-mono text-sm tabular-nums" aria-live="polite">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty(id, qty + 1)}
                        className="flex h-9 w-9 items-center justify-center rounded-full text-lg hover:bg-crema/10"
                        aria-label={`One more ${item.name}`}
                      >
                        +
                      </button>
                    </div>
                    <Price value={item.price * qty} className="w-16 text-right font-display font-semibold" />
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <footer className="border-t border-crema/10 px-6 pb-6 pt-5">
          <div className="flex items-baseline justify-between">
            <span className="label-mono text-muted">Total</span>
            <Price value={total} className="font-display text-h3 font-bold text-crema" />
          </div>
          {lines.length > 0 && (
            <button type="button" onClick={clear} className="label-mono mt-2 text-muted underline-offset-4 hover:text-crema hover:underline">
              Clear tray
            </button>
          )}

          <button
            type="button"
            onClick={() => setLockedOpen((v) => !v)}
            aria-expanded={lockedOpen}
            aria-controls={lockId}
            className="mt-5 flex w-full items-center justify-between rounded-full border border-dashed border-crema/30 bg-espresso/40 px-5 py-4 text-left transition-colors hover:border-ember"
          >
            <span className="flex items-center gap-3">
              <LockIcon />
              <span className="font-mono text-label font-medium uppercase tracking-[0.12em] text-crema/80">Order on WhatsApp</span>
            </span>
            <span className="rounded-full bg-ember/15 px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-ember">Locked</span>
          </button>

          <div
            id={lockId}
            hidden={!lockedOpen}
            className="mt-3 rounded-2xl border border-ember/30 bg-ember/10 p-5"
          >
            <p className="text-crema">
              WhatsApp ordering arrives in <strong className="font-semibold text-ember">Phase 2</strong> of the Smart Café Toolkit.
            </p>
            <Link to="/owners" onClick={onClose} className="btn-primary mt-4 !px-5 !py-3">
              See what's coming <span aria-hidden="true">→</span>
            </Link>
          </div>
          <p className="mt-4 text-center text-xs text-muted">Demo tray · nothing is sent or charged.</p>
        </footer>
      </div>
    </>
  )
}
