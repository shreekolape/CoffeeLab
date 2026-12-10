import { createContext, useContext } from 'react'
import type Lenis from 'lenis'

export const LenisContext = createContext<Lenis | null>(null)

/** The active Lenis instance, or null when smooth scroll is off (reduced motion). */
export function useLenis(): Lenis | null {
  return useContext(LenisContext)
}

export function scrollToTop(lenis: Lenis | null) {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
  window.scrollTo(0, 0)
}
