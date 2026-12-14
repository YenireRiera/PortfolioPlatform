import CtaSection from '@/features/home/CtaSection'
import FeaturedProjects from '@/features/home/FeaturedProjects'
import Hero from '@/features/home/Hero'
import Services from '@/features/home/Services'
import TechStack from '@/features/home/TechStack'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

export default function Home() {
  useDocumentTitle()

  return (
    <>
      <Hero />
      <FeaturedProjects />
      <Services />
      <TechStack />
      <CtaSection />
    </>
  )
}
