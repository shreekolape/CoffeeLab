import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { MagneticButton } from '../components/MagneticButton'
import { CatchTheBeans } from '../components/CatchTheBeans'
import { usePageMeta } from '../hooks/usePageMeta'

export default function NotFound() {
  usePageMeta({ title: 'Lost at altitude', description: 'This page does not exist. Head back to KOVA Coffee Lab.' })

  return (
    <>
      <PageHero size="xl" eyebrow="Error 404 · ALT unknown" title="Lost at altitude." sub="This page wandered off the trail somewhere between the hills and your cup.">
        <div className="mt-10">
          <MagneticButton>
            <Link to="/" className="btn-primary">
              <span aria-hidden="true">←</span> Back home
            </Link>
          </MagneticButton>
        </div>
      </PageHero>
      <section aria-labelledby="game-title" className="container-site pb-32">
        <h2 id="game-title" className="label-mono mb-6 text-ice">
          While you're here
        </h2>
        <CatchTheBeans />
      </section>
    </>
  )
}
