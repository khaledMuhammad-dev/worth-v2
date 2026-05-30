'use client'

import { useCallback, useEffect, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import Autoplay from 'embla-carousel-autoplay'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight, Linkedin, Twitter, Instagram } from 'lucide-react'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import type { TeamMember } from '@/schemas/team.schema'

function BehanceIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M7.5 11.5h3.2c1.1 0 2-.5 2-1.7s-.9-1.6-2.1-1.6H7.5v3.3zm0 2.5v3.8h3.4c1.3 0 2.3-.6 2.3-1.9s-1-1.9-2.4-1.9H7.5zm-4-8.8h7.1c2.8 0 4.5 1.4 4.5 3.7 0 1.5-.9 2.8-2.3 3.4 1.8.5 3 1.9 3 3.9 0 2.7-2.1 4.3-5.4 4.3H3.5V5.2zM18.5 9.2h4.8V7.5h-4.8v1.7zm.1 6.8c2.2 0 3.5-1.2 3.7-2.9h-2.2c-.1.7-.7 1.2-1.5 1.2-.9 0-1.5-.6-1.6-1.6h6c0 .2.1.5.1.8 0 2.8-1.9 4.5-4.9 4.5-3 0-4.8-1.8-4.8-4.4 0-2.5 1.8-4.6 4.7-4.6z" />
    </svg>
  )
}

function TeamMemberCard({
  member,
  isAr,
  priority,
}: {
  member: TeamMember
  isAr: boolean
  priority?: boolean
}) {
  const [loaded, setLoaded] = useState(false)
  const name = isAr ? member.nameAR : member.nameEN
  const role = isAr ? member.roleAR : member.roleEN
  const bio = isAr ? member.bioAR : member.bioEN
  const links = member.socialLinks ?? {}

  return (
    <article className="team-card h-full rounded-2xl border border-border-custom bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:bg-sop-surface dark:border-sop-border dark:hover:shadow-sop-card">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-surface mb-4 dark:bg-sop-bg">
        {!loaded && (
          <div className="absolute inset-0 animate-pulse bg-muted/20 dark:bg-sop-elevated" />
        )}
        {member.photoUrl ? (
          <Image
            src={member.photoUrl}
            alt={name}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            loading={priority ? 'eager' : 'lazy'}
            priority={priority}
            onLoad={() => setLoaded(true)}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl font-bold text-primary/30">
            {name.charAt(0)}
          </div>
        )}
      </div>
      <h3 className="font-heading font-bold text-foreground dark:text-sop-foreground">{name}</h3>
      <p className="text-sm text-primary mt-1 dark:text-primary">{role}</p>
      <p className="text-sm text-muted mt-3 line-clamp-3 dark:text-sop-muted">{bio}</p>
      <div className="mt-4 flex gap-3">
        {links.linkedin && (
          <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-primary dark:text-sop-muted dark:hover:text-primary" aria-label="LinkedIn">
            <Linkedin className="h-4 w-4" />
          </a>
        )}
        {links.twitter && (
          <a href={links.twitter} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-primary dark:text-sop-muted dark:hover:text-primary" aria-label="Twitter">
            <Twitter className="h-4 w-4" />
          </a>
        )}
        {links.instagram && (
          <a href={links.instagram} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-primary dark:text-sop-muted dark:hover:text-primary" aria-label="Instagram">
            <Instagram className="h-4 w-4" />
          </a>
        )}
        {links.behance && (
          <a href={links.behance} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-primary dark:text-sop-muted dark:hover:text-primary" aria-label="Behance">
            <BehanceIcon className="h-4 w-4" />
          </a>
        )}
      </div>
    </article>
  )
}

interface TeamCarouselProps {
  members: TeamMember[]
}

export function TeamCarousel({ members }: TeamCarouselProps) {
  const { t, i18n } = useTranslation()
  const isAr = i18n.language?.startsWith('ar')
  const isRtl = isAr

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: members.length > 3,
      direction: isRtl ? 'rtl' : 'ltr',
      align: 'start',
      slidesToScroll: 1,
    },
    [Autoplay({ delay: 5000, stopOnInteraction: true, stopOnMouseEnter: true })]
  )

  const [selectedIndex, setSelectedIndex] = useState(0)
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([])

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi])
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi])
  const scrollTo = useCallback((i: number) => emblaApi?.scrollTo(i), [emblaApi])

  useEffect(() => {
    if (!emblaApi) return
    setScrollSnaps(emblaApi.scrollSnapList())
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap())
    emblaApi.on('select', onSelect)
    onSelect()
    return () => { emblaApi.off('select', onSelect) }
  }, [emblaApi])

  useEffect(() => {
    emblaApi?.reInit({ direction: isRtl ? 'rtl' : 'ltr' })
  }, [emblaApi, isRtl])

  if (members.length === 0) return null

  return (
    <section className="section-padding bg-surface dark:bg-sop-surface">
      <div className="section-container">
        <div className="mb-12 md:mb-16">
          <h2 className="font-heading text-heading-l text-foreground dark:text-sop-foreground">
            {t('about.teamTitle')}
          </h2>
          <p className="mt-4 text-muted dark:text-sop-muted">{t('about.teamSubtitle')}</p>
        </div>

        <div className="relative">
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex touch-pan-y -ms-4">
              {members.map((member, i) => (
                <div
                  key={member.id}
                  className="min-w-0 shrink-0 grow-0 basis-full ps-4 sm:basis-1/2 lg:basis-1/3"
                >
                  <TeamMemberCard member={member} isAr={isAr} priority={i < 3} />
                </div>
              ))}
            </div>
          </div>

          {members.length > 1 && (
            <>
              <button
                type="button"
                onClick={scrollPrev}
                className={cn(
                  'absolute top-1/2 -translate-y-1/2 z-10 hidden md:flex h-10 w-10 items-center justify-center rounded-full border bg-white shadow dark:bg-sop-elevated dark:border-sop-border',
                  isRtl ? '-end-5' : '-start-5'
                )}
                aria-label="Previous"
              >
                <ChevronLeft className={cn('h-5 w-5', isRtl && 'rotate-180')} />
              </button>
              <button
                type="button"
                onClick={scrollNext}
                className={cn(
                  'absolute top-1/2 -translate-y-1/2 z-10 hidden md:flex h-10 w-10 items-center justify-center rounded-full border bg-white shadow dark:bg-sop-elevated dark:border-sop-border',
                  isRtl ? '-start-5' : '-end-5'
                )}
                aria-label="Next"
              >
                <ChevronRight className={cn('h-5 w-5', isRtl && 'rotate-180')} />
              </button>
            </>
          )}
        </div>

        {scrollSnaps.length > 1 && (
          <div className="mt-8 flex justify-center gap-2">
            {scrollSnaps.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => scrollTo(i)}
                className={cn(
                  'h-2 rounded-full transition-all',
                  i === selectedIndex ? 'w-6 bg-primary' : 'w-2 bg-border-custom dark:bg-sop-border'
                )}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
