"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <SiteLayout>
      <section className="section-padding bg-white min-h-[60vh] flex items-center dark:bg-sop-bg">
        <div className="section-container text-center">
          <div className="mx-auto mb-8 relative w-48 h-48">
            <div className="absolute inset-0 rounded-full bg-primary-light" />
            <div className="absolute inset-4 rounded-full bg-primary/20 flex items-center justify-center">
              <span className="font-heading text-6xl font-bold text-primary">404</span>
            </div>
          </div>
          <h1 className="font-heading text-heading-l text-foreground mb-4 dark:text-sop-foreground">
            {t("notFound.title")}
          </h1>
          <p className="text-muted max-w-md mx-auto mb-8 dark:text-sop-muted">
            {t("notFound.description")}
          </p>
          <Button asChild size="lg">
            <Link href="/">{t("cta.backHome")}</Link>
          </Button>
        </div>
      </section>
    </SiteLayout>
  );
}
