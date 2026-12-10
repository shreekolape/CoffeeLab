import { PageHero } from '../components/PageHero'
import { usePageMeta } from '../hooks/usePageMeta'
import { Contact, Features, Process, Services, StatusStrip } from '../sections/owners/OwnerSections'
import { RegularsEngine } from '../sections/owners/RegularsEngine'

export default function Owners() {
  usePageMeta({
    title: 'For Café Owners',
    description:
      'The Smart Café Toolkit: a website, WhatsApp AI ordering, a live orders dashboard and a nightly owner summary, rolled out in phases.',
  })

  return (
    <>
      <PageHero
        eyebrow="For café & restaurant owners"
        title="The Smart Café Toolkit"
        size="xl"
        sub="This demo shows the website. Here's what comes next: tools that take orders, run your kitchen and report to you every night, rolling out in phases."
      >
        <StatusStrip />
      </PageHero>
      <RegularsEngine />
      <Features />
      <Services />
      <Process />
      <Contact />
    </>
  )
}
