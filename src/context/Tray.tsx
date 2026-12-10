import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { menuById } from '../data/menu'
import { readStore, writeStore } from '../lib/storage'

const KEY = 'kova-tray'

type Lines = Record<string, number>

type TrayState = {
  lines: { id: string; qty: number }[]
  count: number
  total: number
  /** Increments on every add, so the tray button can bounce. */
  addTick: number
  add: (id: string) => void
  setQty: (id: string, qty: number) => void
  clear: () => void
}

const TrayContext = createContext<TrayState | null>(null)

function load(): Lines {
  try {
    const raw = readStore(KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return {}
    // Keep only known items with sane quantities.
    return Object.fromEntries(
      Object.entries(parsed as Record<string, unknown>).filter(
        ([id, q]) => id in menuById && typeof q === 'number' && q > 0 && q < 100,
      ),
    ) as Lines
  } catch {
    return {}
  }
}

/** Demo tray: React state mirrored to localStorage (failures are ignored). */
export function TrayProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Lines>(load)
  const [addTick, setAddTick] = useState(0)

  useEffect(() => {
    try {
      writeStore(KEY, JSON.stringify(items))
    } catch {
      /* ignore */
    }
  }, [items])

  const add = useCallback((id: string) => {
    setItems((s) => ({ ...s, [id]: Math.min((s[id] ?? 0) + 1, 99) }))
    setAddTick((t) => t + 1)
  }, [])

  const setQty = useCallback((id: string, qty: number) => {
    setItems((s) => {
      const next = { ...s }
      if (qty <= 0) delete next[id]
      else next[id] = Math.min(qty, 99)
      return next
    })
  }, [])

  const clear = useCallback(() => setItems({}), [])

  const value = useMemo<TrayState>(() => {
    const lines = Object.entries(items).map(([id, qty]) => ({ id, qty }))
    return {
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      total: lines.reduce((n, l) => n + l.qty * (menuById[l.id]?.price ?? 0), 0),
      addTick,
      add,
      setQty,
      clear,
    }
  }, [items, addTick, add, setQty, clear])

  return <TrayContext.Provider value={value}>{children}</TrayContext.Provider>
}

export function useTray(): TrayState {
  const ctx = useContext(TrayContext)
  if (!ctx) throw new Error('useTray must be used inside <TrayProvider>')
  return ctx
}
