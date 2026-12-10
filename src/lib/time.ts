/** Café-local time helpers. KOVA is in Pune, so everything is computed in IST. */
export const CAFE_TZ = 'Asia/Kolkata'
export const OPEN_MIN = 8 * 60
export const CLOSE_MIN = 23 * 60

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const

export type CafeNow = {
  /** 0 = Monday … 6 = Sunday */
  dayIndex: number
  /** minutes since midnight */
  minutes: number
  /** yyyy-mm-dd */
  isoDate: string
}

export function cafeNow(date = new Date()): CafeNow {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: CAFE_TZ,
    weekday: 'long',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  return {
    dayIndex: DAYS.indexOf(get('weekday') as (typeof DAYS)[number]),
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
    isoDate: `${get('year')}-${get('month')}-${get('day')}`,
  }
}

export const isOpenAt = (minutes: number) => minutes >= OPEN_MIN && minutes < CLOSE_MIN

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export function formatDuration(mins: number): string {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return h ? `${h} h ${m} min` : `${m} min`
}

/** "18:30" → "6:30 PM" */
export function to12h(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${suffix}`
}
