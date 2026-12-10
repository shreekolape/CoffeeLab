import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { addDays, cafeNow, to12h } from '../../lib/time'
import { MagneticButton } from '../../components/MagneticButton'

type Values = { name: string; phone: string; date: string; time: string; guests: string; note: string }
type Field = keyof Values
type Errors = Partial<Record<Field, string>>

const EMPTY: Values = { name: '', phone: '', date: '', time: '', guests: '2', note: '' }
const NOTE_MAX = 200
const FIRST_SLOT = '08:00'
const LAST_SLOT = '22:00'

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

function validate(v: Values): Errors {
  const e: Errors = {}
  const now = cafeNow()

  if (v.name.trim().length < 2) e.name = 'Please enter your name.'

  const digits = v.phone.replace(/[\s()-]/g, '').replace(/^(\+91|0091|91(?=\d{10}$)|0)/, '')
  if (!v.phone.trim()) e.phone = 'We need a number to confirm your table.'
  else if (!/^[6-9]\d{9}$/.test(digits)) e.phone = 'Enter a 10-digit Indian mobile number.'

  if (!v.date) e.date = 'Pick a date.'
  else if (v.date < now.isoDate) e.date = 'That date has already passed.'
  else if (v.date > addDays(now.isoDate, 60)) e.date = 'We take bookings up to 60 days ahead.'

  if (!v.time) e.time = 'Pick a time.'
  else if (v.time < FIRST_SLOT || v.time > LAST_SLOT) e.time = 'Tables are bookable from 8:00 AM to 10:00 PM.'
  else if (v.date === now.isoDate && toMinutes(v.time) <= now.minutes + 15) e.time = 'Choose a time at least 15 minutes from now.'

  const g = Number(v.guests)
  if (!Number.isInteger(g) || g < 1 || g > 8) e.guests = 'Choose 1 to 8 guests.'

  if (v.note.length > NOTE_MAX) e.note = `Keep the note under ${NOTE_MAX} characters.`
  return e
}

const inputBase =
  'w-full rounded-xl border bg-espresso/60 px-4 py-3.5 text-crema placeholder:text-muted/70 transition-colors focus:border-ember focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember'

function FieldWrap({ id, label, error, hint, children, className = '' }: { id: string; label: string; error?: string; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label-mono mb-2 block text-crema/80">
        {label}
      </label>
      {children}
      <div className="mt-1.5 min-h-[1.25rem] text-sm">
        {error ? (
          <p id={`${id}-error`} className="flex items-center gap-1.5 text-[#FF9A6E]">
            <span aria-hidden="true">!</span> {error}
          </p>
        ) : (
          hint
        )}
      </div>
    </div>
  )
}

export function BookingForm() {
  const uid = useId()
  const id = (f: Field) => `${uid}-${f}`
  const [values, setValues] = useState<Values>(EMPTY)
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})
  const [submitted, setSubmitted] = useState<Values | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const confirmRef = useRef<HTMLDivElement>(null)

  const errors = validate(values)
  const show = (f: Field) => (touched[f] ? errors[f] : undefined)
  const today = cafeNow().isoDate

  const set = (f: Field) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [f]: e.target.value }))
  const blur = (f: Field) => () => setTouched((t) => ({ ...t, [f]: true }))
  const aria = (f: Field) => ({
    id: id(f),
    name: f,
    'aria-invalid': show(f) ? true : undefined,
    'aria-describedby': show(f) ? `${id(f)}-error` : undefined,
    onBlur: blur(f),
    onChange: set(f),
    value: values[f],
    className: `${inputBase} ${show(f) ? 'border-[#FF9A6E]' : 'border-crema/15'}`,
  })

  const onSubmit = (e: FormEvent) => {
    e.preventDefault() // demo: nothing is sent anywhere
    const all = Object.fromEntries(Object.keys(EMPTY).map((k) => [k, true])) as Record<Field, boolean>
    setTouched(all)
    const errs = validate(values)
    const first = (Object.keys(EMPTY) as Field[]).find((f) => errs[f])
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(id(first))}`)?.focus()
      return
    }
    setSubmitted(values)
    requestAnimationFrame(() => confirmRef.current?.focus())
  }

  if (submitted) {
    const date = new Date(`${submitted.date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })
    return (
      <div ref={confirmRef} tabIndex={-1} role="status" className="rounded-[1.75rem] border border-ember/40 bg-ember/10 p-8 outline-none md:p-10">
        <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-full bg-ember text-xl text-espresso">
          ✓
        </span>
        <h3 className="display mt-6 text-h3">Table request received</h3>
        <p className="label-mono mt-2 text-ember">Demo — no booking was sent</p>
        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
          {[
            ['Name', submitted.name.trim()],
            ['Guests', submitted.guests],
            ['Date', date],
            ['Time', to12h(submitted.time)],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="label-mono text-muted">{k}</dt>
              <dd className="mt-1 text-crema">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-crema/75">In a live build this would land on the café's phone, and you'd get a WhatsApp confirmation.</p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(null)
            setValues(EMPTY)
            setTouched({})
          }}
          className="btn-secondary mt-8"
        >
          Make another request
        </button>
      </div>
    )
  }

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="grid gap-x-5 gap-y-2 sm:grid-cols-2" aria-describedby={`${uid}-demo`}>
      <FieldWrap id={id('name')} label="Name" error={show('name')}>
        <input type="text" autoComplete="name" placeholder="Your name" required {...aria('name')} />
      </FieldWrap>
      <FieldWrap id={id('phone')} label="Phone" error={show('phone')}>
        <input type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" required {...aria('phone')} />
      </FieldWrap>
      <FieldWrap id={id('date')} label="Date" error={show('date')}>
        <input type="date" min={today} max={addDays(today, 60)} required {...aria('date')} />
      </FieldWrap>
      <FieldWrap id={id('time')} label="Time" error={show('time')} hint={<span className="text-muted">8:00 AM – 10:00 PM</span>}>
        <input type="time" min={FIRST_SLOT} max={LAST_SLOT} step={900} required {...aria('time')} />
      </FieldWrap>
      <FieldWrap id={id('guests')} label="Guests" error={show('guests')}>
        <select {...aria('guests')}>
          {Array.from({ length: 8 }, (_, i) => (
            <option key={i} value={i + 1}>
              {i + 1} {i === 0 ? 'guest' : 'guests'}
            </option>
          ))}
        </select>
      </FieldWrap>
      <div className="hidden sm:block" />
      <FieldWrap
        id={id('note')}
        label="Note (optional)"
        error={show('note')}
        className="sm:col-span-2"
        hint={
          <span className={`tabular-nums ${values.note.length > NOTE_MAX ? 'text-[#FF9A6E]' : 'text-muted'}`}>
            {values.note.length}/{NOTE_MAX}
          </span>
        }
      >
        <textarea rows={3} placeholder="Window seat, a birthday, a quiet corner upstairs…" {...aria('note')} />
      </FieldWrap>
      <div className="mt-2 flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p id={`${uid}-demo`} className="text-sm text-muted">
          Demo form · nothing is sent.
        </p>
        <MagneticButton>
          <button type="submit" className="btn-primary">
            Request a table <span aria-hidden="true">→</span>
          </button>
        </MagneticButton>
      </div>
    </form>
  )
}
