"use client";

import { useTranslation } from "react-i18next";
import { PageHero } from "@/components/shared/PageHero";

interface LegalPageProps {
  titleKey: string;
  content: string[];
}

export function LegalPage({ titleKey, content }: LegalPageProps) {
  const { t } = useTranslation();

  return (
    <>
      <PageHero titleKey={titleKey} />
      <section className="section-padding bg-white dark:bg-sop-bg">
        <div className="section-container max-w-3xl">
          <p className="text-sm text-muted mb-8 dark:text-sop-subtle">{t("legal.lastUpdated")}</p>
          <div className="space-y-6 text-muted dark:text-sop-muted">
            {content.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
