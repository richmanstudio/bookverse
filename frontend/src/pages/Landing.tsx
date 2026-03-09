import { LandingNavbar } from '../components/layout/LandingNavbar'
import { HeroSection } from '../components/landing/HeroSection'
import { FeaturesSection } from '../components/landing/FeaturesSection'
import { HowItWorks } from '../components/landing/HowItWorks'
import { CTASection } from '../components/landing/CTASection'
import { Footer } from '../components/landing/Footer'

export function Landing() {
  return (
    <div className="overflow-x-hidden">
      <LandingNavbar />
      <HeroSection />
      <FeaturesSection />
      <HowItWorks />
      <CTASection />
      <Footer />
    </div>
  )
}
