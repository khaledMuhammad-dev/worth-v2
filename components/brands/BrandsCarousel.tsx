'use client'

import { useEffect } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import Autoplay from 'embla-carousel-autoplay'
import { useTranslation } from 'react-i18next'
import Image from 'next/image'
import Link from 'next/link'
import type { Brand } from '@/schemas/brand.schema'

interface BrandsCarouselProps {
  className?: string
}

export function BrandsCarousel({ brands, className }: BrandsCarouselProps & { brands: Brand[] }) {
  const { t } = useTranslation()

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: 'start', slidesToScroll: 1 },
    [Autoplay({ delay: 3000, stopOnInteraction: false })]
  )

  useEffect(() => {
    emblaApi?.reInit()
  }, [emblaApi, brands.length])

  if (brands.length === 0) return null

  return (
    <section className={className ?? 'py-12 bg-surface border-y border-border-custom dark:bg-sop-surface dark:border-sop-border'}>
      <div className="section-container">
        <p className="text-center text-sm font-medium text-muted mb-8 dark:text-sop-muted">
          {t('about.clientsTitle')}
        </p>
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex touch-pan-y -ms-6">
            {brands.map((brand) => {
              const inner = (
                <div className="flex h-16 items-center justify-center px-4 grayscale opacity-60 transition-all duration-300 hover:grayscale-0 hover:opacity-100 dark:invert dark:brightness-200 dark:opacity-50 dark:hover:opacity-100 dark:hover:invert-0">
                  <Image
                    src={brand.logoUrl}
                    alt={brand.name}
                    width={120}
                    height={48}
                    className="h-10 w-auto object-contain"
                    loading="lazy"
                  />
                </div>
              )
              return (
                <div
                  key={brand.id}
                  className="min-w-0 shrink-0 grow-0 basis-1/3 sm:basis-1/4 lg:basis-1/6 ps-6"
                >
                  {brand.websiteUrl ? (
                    <Link href={brand.websiteUrl} target="_blank" rel="noopener noreferrer">
                      {inner}
                    </Link>
                  ) : inner}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
