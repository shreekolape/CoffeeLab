/** Storage helpers: private mode or blocked storage must never break the UI. */
type Store = 'local' | 'session'

const getStore = (s: Store): Storage | null => {
  try {
    return s === 'local' ? window.localStorage : window.sessionStorage
  } catch {
    return null
  }
}

export function readStore(key: string, s: Store = 'local'): string | null {
  try {
    return getStore(s)?.getItem(key) ?? null
  } catch {
    return null
  }
}

export function writeStore(key: string, value: string, s: Store = 'local'): void {
  try {
    getStore(s)?.setItem(key, value)
  } catch {
    /* ignore */
  }
}
