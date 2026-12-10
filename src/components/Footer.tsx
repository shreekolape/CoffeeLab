import { Link } from 'react-router-dom'
import { author, navItems, site } from '../data/site'

const colTitle = 'label-mono mb-5 text-muted'

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-crema/10 bg-espresso pt-20 md:pt-28">
      <div className="container-site grid gap-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-3">
          <h2 className={colTitle}>Visit</h2>
          <address className="not-italic leading-relaxed text-crema">
            {site.address.line1}
            <br />
            {site.address.line2}
          </address>
          <p className="mt-4 leading-relaxed text-crema/80">
            Mon–Sun
            <br />
            <span className="tabular-nums">8:00 AM – 11:00 PM</span>
          </p>
        </div>

        <nav aria-label="Footer" className="lg:col-span-2">
          <h2 className={colTitle}>Explore</h2>
          <ul className="space-y-2.5">
            {navItems.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="text-crema/80 transition-colors hover:text-ember">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-2">
          <h2 className={colTitle}>Say hi</h2>
          <a href={site.instagram.url} className="text-crema/80 transition-colors hover:text-ember" aria-label="Instagram (placeholder link)">
            Instagram {site.instagram.handle}
          </a>
          <p className="label-mono mt-4 text-ice/80">ALT 560 M · PUNE</p>
        </div>

        <div className="rounded-2xl border border-crema/10 bg-roast/60 p-6 sm:col-span-2 lg:col-span-5 lg:p-8">
          <h2 className={colTitle}>Credits</h2>
          <p className="text-lead text-crema">
            Concept, design &amp; build:{' '}
            <a
              href={author.portfolio}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-ember decoration-1 underline-offset-4 transition-colors hover:text-ember"
            >
              {author.name}
              <span aria-hidden="true"> ↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
          <p className="mt-2 text-crema/70">Built with React, Three.js &amp; GSAP</p>
          <Link to="/owners" className="label-mono mt-6 inline-flex items-center gap-2 text-ember hover:text-crema">
            Want a site like this? <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      {/* Giant wordmark: SVG text stretched to the exact container width */}
      <div className="container-site mt-20 md:mt-28" aria-hidden="true">
        <svg viewBox="0 0 1000 236" className="w-full overflow-visible">
          <defs>
            <linearGradient id="kova-wordmark" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#F3E7D9" />
              <stop offset="1" stopColor="#F3E7D9" stopOpacity="0.06" />
            </linearGradient>
          </defs>
          <text
            x="0"
            y="228"
            textLength="1000"
            lengthAdjust="spacingAndGlyphs"
            fill="url(#kova-wordmark)"
            style={{ font: '800 310px Unbounded, system-ui, sans-serif' }}
          >
            KOVA
          </text>
        </svg>
      </div>

      <div className="container-site flex flex-col gap-2 border-t border-crema/10 pb-20 pt-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 KOVA Coffee Lab · a fictional café made for demo purposes</p>
        <p className="label-mono text-ice/70">BABA BUDANGIRI → PUNE → YOUR CUP</p>
      </div>
    </footer>
  )
}
