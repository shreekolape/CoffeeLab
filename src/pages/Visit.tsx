import { PageHero } from '../components/PageHero'
import { RevealText } from '../components/RevealText'
import { usePageMeta } from '../hooks/usePageMeta'
import { site } from '../data/site'
import { HoursTable, OpenPill } from '../sections/visit/Hours'
import { MapArt } from '../sections/visit/MapArt'
import { BookingForm } from '../sections/visit/BookingForm'

const GETTING_HERE = ['5 min from Koregaon Park main road', 'Parking on Lane 6', 'Pet-friendly patio']

export default function Visit() {
  usePageMeta({
    title: 'Visit',
    description: 'Find KOVA Coffee Lab on Lane 6, Koregaon Park, Pune. Open daily 8 AM – 11 PM. Request a table.',
  })

  return (
    <>
      <PageHero eyebrow={`${site.address.line1} · ${site.address.line2}`} title="Visit">
        <div className="mt-8">
          <OpenPill />
        </div>
      </PageHero>

      <section aria-label="Hours and location" className="container-site grid gap-14 pb-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div>
          <HoursTable />
          <div className="mt-12">
            <h2 className="label-mono mb-4 text-muted">Address</h2>
            <address className="font-display text-h3 font-semibold not-italic leading-tight">
              {site.address.line1}
              <br />
              {site.address.line2}
            </address>
          </div>
          <div className="mt-10">
            <h2 className="label-mono mb-4 text-muted">Getting here</h2>
            <ul className="flex flex-wrap gap-2.5">
              {GETTING_HERE.map((c) => (
                <li key={c} className="chip">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-ember" />
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="lg:pt-10">
          <MapArt />
        </div>
      </section>

      <section aria-labelledby="book-title" className="border-t border-crema/10 bg-roast/40 py-24 md:py-32">
        <div className="container-site grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          <div>
            <p className="label-mono text-ice">Table booking</p>
            <RevealText as="h2" id="book-title" text="Save a seat." className="display mt-5 text-h1" />
            <p className="mt-6 max-w-md text-lead text-crema/75">
              42 seats, two floors and a quiet zone upstairs. Tell us when you're coming and we'll keep a table warm.
            </p>
          </div>
          <BookingForm />
        </div>
      </section>
    </>
  )
}
