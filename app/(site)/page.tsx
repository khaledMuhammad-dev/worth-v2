import { getContentData, getBrands } from '@/lib/content'
import { PageContentProvider } from '@/providers/PublicContentProvider'
import type { HomeContent } from '@/lib/types/content'
import { HeroSection } from '@/components/home/HeroSection'
import { ServicesOverview } from '@/components/home/ServicesOverview'
import { ProcessSection } from '@/components/home/ProcessSection'
import { AboutTeaser } from '@/components/home/AboutTeaser'
import { TestimonialsSection } from '@/components/home/TestimonialsSection'
import { BrandsCarousel } from '@/components/brands/BrandsCarousel'
import { CTABanner } from '@/components/shared/CTABanner'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [home, brands] = await Promise.all([
    getContentData<HomeContent>('home'),
    getBrands(),
  ])

  return (
    <PageContentProvider pageContent={home}>
      <HeroSection />
      <ServicesOverview />
      <ProcessSection />
      <AboutTeaser />
      <TestimonialsSection />
      <BrandsCarousel brands={brands} />
      <CTABanner />
    </PageContentProvider>
  )
}
