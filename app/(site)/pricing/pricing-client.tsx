"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { ChevronRight, Home } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { CTABanner } from "@/components/shared/CTABanner";
import { PricingGrid } from "@/components/pricing/PricingGrid";
import { PricingSection } from "@/components/pricing/PricingSection";
import { CmsHeadingWithAccent } from "@/lib/cms-heading";
import { cn } from "@/lib/utils";
import type { PricingContent } from "@/lib/types/content";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQ_KEYS = ["faq1", "faq2", "faq3", "faq4"] as const;

function hasCmsPricing(content: PricingContent | null | undefined): content is PricingContent {
  return Boolean(content?.packages?.length);
}

function CmsPricingHero({ data }: { data: PricingContent }) {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language?.startsWith("ar");
  const isAr = isRtl;
  const heading = isAr ? data.hero.headingAR : data.hero.headingEN;
  const accentWord = isAr ? data.hero.accentWordAR : data.hero.accentWordEN;
  const subheading = isAr ? data.hero.subheadingAR : data.hero.subheadingEN;

  return (
    <section
      className={cn(
        "relative bg-surface section-padding overflow-hidden dark:bg-sop-surface dark:border-b dark:border-sop-border",
        "dark:after:content-[''] dark:after:absolute dark:after:inset-0 dark:after:bg-gradient-to-b dark:after:from-sop-purple/5 dark:after:to-transparent dark:after:pointer-events-none"
      )}
    >
      <div className="section-container relative z-10">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-2 text-sm text-muted dark:text-sop-muted"
        >
          <Link
            href="/"
            className="hover:text-primary transition-colors flex items-center gap-1 dark:hover:text-sop-purple"
          >
            <Home className="h-4 w-4" />
          </Link>
          <ChevronRight
            className={cn("h-4 w-4 text-border-custom dark:text-sop-border", isRtl && "rotate-180")}
          />
          <span className="text-primary font-medium dark:text-primary">
            {t("pricing.breadcrumb")}
          </span>
        </nav>
        <h1 className="font-heading text-heading-xl text-foreground max-w-3xl dark:text-sop-foreground">
          <CmsHeadingWithAccent
            heading={heading}
            accentWord={accentWord}
            caseInsensitive={!isRtl}
          />
        </h1>
        {subheading && (
          <p className="mt-4 max-w-2xl text-muted text-body dark:text-sop-muted">{subheading}</p>
        )}
      </div>
      <div
        className="absolute top-10 right-10 h-24 w-24 rounded-full bg-primary/10 blur-2xl dark:bg-sop-purple/10"
        aria-hidden
      />
    </section>
  );
}

export default function PricingPageClient({
  content,
}: {
  content: PricingContent | null;
}) {
  const { t } = useTranslation();
  const useCms = hasCmsPricing(content);

  return (
    <>
      {useCms ? <CmsPricingHero data={content} /> : (
        <PageHero
          titleKey="pricing.pageTitle"
          subtitleKey="pricing.subtitle"
          breadcrumbKey="pricing.breadcrumb"
        />
      )}

      <section className="section-padding bg-white dark:bg-sop-bg">
        <div className="section-container">
          {useCms ? <PricingSection data={content} /> : <PricingGrid />}
        </div>
      </section>

      {!useCms && (
        <section className="section-padding bg-surface dark:bg-sop-surface">
          <div className="section-container max-w-3xl mx-auto">
            <h2 className="font-heading text-heading-m text-center mb-10 dark:text-sop-foreground">
              {t("pricing.faqTitle")}
            </h2>
            <Accordion type="single" collapsible className="w-full">
              {FAQ_KEYS.map((key) => (
                <AccordionItem key={key} value={key}>
                  <AccordionTrigger>{t(`pricing.${key}.q`)}</AccordionTrigger>
                  <AccordionContent>{t(`pricing.${key}.a`)}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      )}

      <CTABanner />
    </>
  );
}
