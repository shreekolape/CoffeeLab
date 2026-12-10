import { useEffect, useState } from 'react'
import { CLOSE_MIN, DAYS, OPEN_MIN, cafeNow, formatDuration, isOpenAt } from '../../lib/time'

/** Re-reads café time every 30 s so the pill stays honest. */
export function useCafeNow() {
  const [now, setNow] = useState(cafeNow)
  useEffect(() => {
    const id = window.setInterval(() => setNow(cafeNow()), 30_000)
    return () => window.clearInterval(id)
  }, [])
  return now
}

export function OpenPill() {
  const now = useCafeNow()
  const open = isOpenAt(now.minutes)
  const detail = open
    ? `Closes at 11:00 PM · in ${formatDuration(CLOSE_MIN - now.minutes)}`
    : now.minutes < OPEN_MIN
      ? `Opens at 8:00 AM · in ${formatDuration(OPEN_MIN - now.minutes)}`
      : 'Opens tomorrow at 8:00 AM'

  return (
    <p className="inline-flex flex-wrap items-center gap-3" role="status">
      <span
        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-label font-medium uppercase tracking-[0.14em] ${
          open ? 'bg-ember text-espresso' : 'border border-crema/20 text-crema'
        }`}
      >
        <span aria-hidden="true" className="relative flex h-2 w-2">
          {open && <span className="absolute inset-0 animate-ping rounded-full bg-espresso opacity-50" />}
          <span className={`relative h-2 w-2 rounded-full ${open ? 'bg-espresso' : 'bg-muted'}`} />
        </span>
        {open ? 'Open now' : 'Closed'}
      </span>
      <span className="text-sm text-crema/70">{detail}</span>
    </p>
  )
}

export function HoursTable() {
  const now = useCafeNow()
  return (
    <table className="w-full border-collapse text-left">
      <caption className="label-mono mb-4 text-left text-muted">Opening hours · Pune time (IST)</caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">Day</th>
          <th scope="col">Hours</th>
        </tr>
      </thead>
      <tbody>
        {DAYS.map((day, i) => {
          const today = i === now.dayIndex
          return (
            <tr
              key={day}
              aria-current={today ? 'date' : undefined}
              className={`border-b border-crema/10 transition-colors ${today ? 'bg-ember/10' : ''}`}
            >
              <th scope="row" className={`py-3.5 pl-4 pr-4 font-medium ${today ? 'text-crema' : 'text-crema/75'}`}>
                <span className="flex items-center gap-3">
                  {day}
                  {today && <span className="rounded-full bg-ember px-2 py-0.5 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-espresso">Today</span>}
                </span>
              </th>
              <td className={`py-3.5 pr-4 text-right font-mono text-sm tabular-nums ${today ? 'text-crema' : 'text-crema/70'}`}>
                8:00 AM – 11:00 PM
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
