import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

type AppState = {
  /** Preloader finished (or was skipped). */
  preloaderDone: boolean
  setPreloaderDone: (v: boolean) => void
  /** A page-transition curtain is covering the screen. */
  transitioning: boolean
  setTransitioning: (v: boolean) => void
}

const AppStateContext = createContext<AppState | null>(null)

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [preloaderDone, setPreloaderDone] = useState(false)
  const [transitioning, setTransitioning] = useState(false)
  const value = useMemo(
    () => ({ preloaderDone, setPreloaderDone, transitioning, setTransitioning }),
    [preloaderDone, transitioning],
  )
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState(): AppState {
  const ctx = useContext(AppStateContext)
  if (!ctx) throw new Error('useAppState must be used inside <AppStateProvider>')
  return ctx
}

/** True once the page is visible: preloader gone and no curtain covering it. Entrance animations wait for this. */
export function usePageReady(): boolean {
  const { preloaderDone, transitioning } = useAppState()
  return preloaderDone && !transitioning
}
