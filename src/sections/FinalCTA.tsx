import { Link } from 'react-router-dom'
import { RevealText } from '../components/RevealText'
import { MagneticButton } from '../components/MagneticButton'
import { site } from '../data/site'

export function FinalCTA() {
  return (
    <section aria-labelledby="cta-title" className="relative overflow-hidden py-32 text-center md:py-48">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(50% 60% at 50% 100%, rgb(255 106 43 / 0.22), transparent 70%)' }}
      />
      <div className="container-site relative">
        <p className="label-mono text-ice">ALT 0 M · You are here</p>
        <RevealText
          as="h2"
          id="cta-title"
          text="Come taste the descent."
          className="display mx-auto mt-6 max-w-[13ch] text-[clamp(2.75rem,1rem+7vw,9.5rem)] leading-[0.92] tracking-[-0.05em]"
        />
        <p className="mx-auto mt-8 max-w-xl text-lead text-crema/75">
          <span className="whitespace-nowrap">{site.address.line1}</span> ·{' '}
          <span className="whitespace-nowrap">Open daily, 8 AM – 11 PM</span>
        </p>
        <div className="mt-12 flex flex-wrap justify-center gap-3">
          <MagneticButton>
            <Link to="/visit" className="btn-primary">
              Plan your visit <span aria-hidden="true">→</span>
            </Link>
          </MagneticButton>
          <Link to="/menu" className="btn-secondary">
            See the menu
          </Link>
        </div>
      </div>
    </section>
  )
}
