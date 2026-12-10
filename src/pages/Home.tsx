import { usePageMeta } from '../hooks/usePageMeta'
import { Hero } from '../sections/Hero'
import { MarqueeTicker } from '../sections/MarqueeTicker'
import { Descent } from '../sections/Descent'
import { SignatureDrinks } from '../sections/SignatureDrinks'
import { Stats } from '../sections/Stats'
import { Space } from '../sections/Space'
import { FinalCTA } from '../sections/FinalCTA'

export default function Home() {
  usePageMeta({})

  return (
    <>
      <Hero />
      <MarqueeTicker />
      <Descent />
      <SignatureDrinks />
      <Stats />
      <Space />
      <FinalCTA />
    </>
  )
}
