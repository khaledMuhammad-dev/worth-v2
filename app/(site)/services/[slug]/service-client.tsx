"use client";

import { use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { CTABanner } from "@/components/shared/CTABanner";
import { ProjectCard } from "@/components/shared/ProjectCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { PROJECTS } from "@/lib/data";

const VALID_SLUGS = [
  "marketing-media-buying",
  "brand-identity",
  "motion-graphics",
  "web-development",
] as const;

type ServiceSlug = (typeof VALID_SLUGS)[number];

export default function ServiceDetailPageClient({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug: rawSlug } = use(params);
  const { t } = useTranslation();
  const slug = rawSlug as ServiceSlug;

  if (!VALID_SLUGS.includes(slug)) notFound();

  const features = t(`servicePages.${slug}.features`, {
    returnObjects: true,
  }) as string[];
  const steps = t(`servicePages.${slug}.steps`, {
    returnObjects: true,
  }) as string[];
  const relatedProjects = PROJECTS.filter((p) => p.service === slug).slice(0, 3);

  return (
    <>
      <PageHero titleKey={`servicePages.${slug}.title`} breadcrumbKey="nav.services" />

      <section className="section-padding bg-white dark:bg-sop-bg">
        <div className="section-container max-w-3xl">
          <h2 className="font-heading text-heading-m text-primary mb-4">
            {t("serviceDetail.overview")}
          </h2>
          <p className="text-muted text-body dark:text-sop-muted">{t(`servicePages.${slug}.overview`)}</p>
        </div>
      </section>

      <section className="section-padding bg-surface dark:bg-sop-surface">
        <div className="section-container">
          <h2 className="font-heading text-heading-m mb-8 dark:text-sop-foreground">{t("serviceDetail.included")}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 max-w-3xl">
            {features.map((feature) => (
              <li key={feature} className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-light dark:bg-sop-elevated">
                  <Check className="h-4 w-4 text-primary dark:text-sop-cyan" />
                </span>
                <span className="dark:text-sop-muted">{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-padding bg-white dark:bg-sop-bg">
        <div className="section-container">
          <SectionHeading
            accentKey="process.titleAccent"
            restKey="serviceDetail.ourProcess"
            className="mb-10"
          />
          <ol className="space-y-4 max-w-2xl">
            {steps.map((step, i) => (
              <li key={step} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white font-bold text-sm dark:shadow-sop-orange">
                  {i + 1}
                </span>
                <span className="pt-2 font-medium dark:text-sop-foreground">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {relatedProjects.length > 0 && (
        <section className="section-padding bg-surface dark:bg-sop-surface">
          <div className="section-container">
            <h2 className="font-heading text-heading-m mb-8 dark:text-sop-foreground">{t("serviceDetail.relatedWork")}</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProjects.map((p) => (
                <ProjectCard key={p.slug} {...p} />
              ))}
            </div>
            <div className="mt-8 text-center">
              <Link href="/work" className="text-primary font-semibold hover:text-primary-dark dark:text-sop-purple dark:hover:text-primary">
                {t("cta.seeOurWork")} →
              </Link>
            </div>
          </div>
        </section>
      )}

      <CTABanner />
    </>
  );
}
