import type { ReactNode } from 'react'
import { RevealText } from './RevealText'

type Props = {
  eyebrow: string
  title: string
  sub?: ReactNode
  children?: ReactNode
  /** 'mega' for one-word titles, 'xl' for longer phrases that must still fit a 360px screen. */
  size?: 'mega' | 'xl'
}

/** Standard inner-page hero: mono eyebrow, giant Unbounded title, optional subline. */
export function PageHero({ eyebrow, title, sub, children, size = 'mega' }: Props) {
  return (
    <section className="container-site relative flex min-h-[70svh] flex-col justify-end pb-16 pt-[calc(var(--nav-h)+4rem)] md:pb-24">
      <p className="label-mono mb-6 text-ice">{eyebrow}</p>
      <RevealText
        as="h1"
        text={title}
        trigger="mount"
        className={`display ${size === 'mega' ? 'text-mega' : 'max-w-[14ch] text-[clamp(2.25rem,1rem+6.5vw,8.5rem)] leading-[0.95] tracking-[-0.045em]'}`}
      />
      {sub && <div className="mt-8 max-w-2xl text-lead text-crema/80">{sub}</div>}
      {children}
    </section>
  )
}
