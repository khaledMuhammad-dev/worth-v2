"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { ChevronRight, Home } from "lucide-react";
import { CmsHeadingWithAccent } from "@/lib/cms-heading";
import { cn } from "@/lib/utils";
import type { ContactContentInput } from "@/schemas/content/contact.schema";

interface ContactHeroProps {
  data: ContactContentInput["hero"];
}

export function ContactHero({ data }: ContactHeroProps) {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language?.startsWith("ar");
  const isAr = isRtl;
  const heading = isAr ? data.headingAR : data.headingEN;
  const accentWord = isAr ? data.accentWordAR : data.accentWordEN;
  const subheading = isAr ? data.subheadingAR : data.subheadingEN;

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
            {t("contact.breadcrumb")}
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
