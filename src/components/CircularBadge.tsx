import { Link } from 'react-router-dom'

type Props = { to: string; text: string; label: string; className?: string }

/** Rotating circular text with an arrow in the middle. */
export function CircularBadge({ to, text, label, className = '' }: Props) {
  return (
    <Link
      to={to}
      aria-label={label}
      className={`group relative block aspect-square rounded-full ${className}`}
    >
      <svg viewBox="0 0 200 200" className="h-full w-full animate-[kova-spin_18s_linear_infinite] group-hover:[animation-duration:6s]" aria-hidden="true">
        <defs>
          <path id="badge-circle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <circle cx="100" cy="100" r="98" fill="rgb(15 11 9 / 0.35)" stroke="rgb(243 231 217 / 0.15)" />
        <text className="fill-crema font-mono text-[15.5px] font-medium uppercase" letterSpacing="3.2">
          <textPath href="#badge-circle" textLength="486" lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
      <span
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 flex h-[34%] w-[34%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-ember text-espresso transition-transform duration-500 ease-expo group-hover:scale-110"
      >
        <svg viewBox="0 0 24 24" className="h-1/2 w-1/2 transition-transform duration-500 ease-expo group-hover:rotate-45" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M7 17 17 7M8 7h9v9" />
        </svg>
      </span>
    </Link>
  )
}
