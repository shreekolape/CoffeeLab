import { author } from '../data/site'

/** Fixed "concept demo" credit pill, bottom-left on every page. */
export function DemoBadge() {
  return (
    <a
      href={author.portfolio}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-3 left-3 z-badge inline-flex items-center gap-2 rounded-full border border-crema/15 bg-roast/85 px-3.5 py-2 font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-crema/85 shadow-lg shadow-black/40 backdrop-blur-md transition-colors hover:border-ember/60 hover:text-crema sm:bottom-4 sm:left-4"
    >
      <span aria-hidden="true" className="relative flex h-2 w-2">
        <span className="absolute inset-0 animate-ping rounded-full bg-ember opacity-60" />
        <span className="relative h-2 w-2 rounded-full bg-ember" />
      </span>
      Concept demo · by {author.name}
      <span className="sr-only">(opens portfolio in a new tab)</span>
    </a>
  )
}
