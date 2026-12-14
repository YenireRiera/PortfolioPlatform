import CtaSection from '@/features/home/CtaSection'
import FeaturedProjects from '@/features/home/FeaturedProjects'
import Hero from '@/features/home/Hero'
import TechStack from '@/features/home/TechStack'

export default function Home() {
  return (
    <>
      <Hero />
      <FeaturedProjects />
      <TechStack />
      <CtaSection />
    </>
  )
}
