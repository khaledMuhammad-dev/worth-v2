"use client";

import { useTranslation } from "react-i18next";
import { PageHero } from "@/components/shared/PageHero";
import { ServiceCard } from "@/components/shared/ServiceCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { CTABanner } from "@/components/shared/CTABanner";
import { PricingGrid } from "@/components/pricing/PricingGrid";
import { SERVICES } from "@/lib/data";

const SERVICE_KEYS: Record<string, { title: string; desc: string }> = {
  "marketing-media-buying": {
    title: "services.marketing.title",
    desc: "services.marketing.description",
  },
  "brand-identity": {
    title: "services.brand.title",
    desc: "services.brand.description",
  },
  "motion-graphics": {
    title: "services.motion.title",
    desc: "services.motion.description",
  },
  "web-development": {
    title: "services.web.title",
    desc: "services.web.description",
  },
  "content-strategy": {
    title: "services.content.title",
    desc: "services.content.description",
  },
};

const STEPS = ["step1", "step2", "step3", "step4"] as const;

export default function ServicesPageClient() {
  const { t } = useTranslation();

  return (
    <>
      <PageHero
        titleKey="nav.services"
        subtitleKey="services.sectionSubtitle"
        breadcrumbKey="nav.services"
      />

      <section className="section-padding bg-white dark:bg-sop-bg">
        <div className="section-container">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => (
              <ServiceCard
                key={s.slug}
                titleKey={SERVICE_KEYS[s.slug].title}
                descriptionKey={SERVICE_KEYS[s.slug].desc}
                href={`/services/${s.slug}`}
                icon={s.icon}
                iconColor={s.iconColor}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-surface dark:bg-sop-surface">
        <div className="section-container">
          <SectionHeading
            accentKey="process.titleAccent"
            restKey="process.titleRest"
            subtitleKey="process.subtitle"
            align="center"
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 max-w-4xl mx-auto">
            {STEPS.map((step, i) => (
              <div key={step} className="text-center">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white font-bold mb-4">
                  {i + 1}
                </span>
                <h3 className="font-semibold">{t(`process.${step}.title`)}</h3>
                <p className="mt-2 text-sm text-muted">{t(`process.${step}.description`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-white dark:bg-sop-bg">
        <div className="section-container">
          <SectionHeading
            accentKey="pricing.pageTitle"
            restKey="pricing.subtitle"
            align="center"
          />
          <PricingGrid />
        </div>
      </section>

      <CTABanner />
    </>
  );
}
