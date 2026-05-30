"use client";

import Image from "next/image";
import { useTranslation } from "react-i18next";
import { Target, Eye, Lightbulb, Handshake } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { CTABanner } from "@/components/shared/CTABanner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TeamCarousel } from "@/components/team/TeamCarousel";
import { BrandsCarousel } from "@/components/brands/BrandsCarousel";
import type { TeamMember } from "@/schemas/team.schema";
import type { Brand } from "@/schemas/brand.schema";

const VALUES = [
  { key: "value1", icon: Target, color: "bg-yellow-100 text-yellow-600" },
  { key: "value2", icon: Eye, color: "bg-green-100 text-green-600" },
  { key: "value3", icon: Lightbulb, color: "bg-purple-100 text-purple-600" },
  { key: "value4", icon: Handshake, color: "bg-red-100 text-red-600" },
] as const;

const MILESTONES = ["milestone1", "milestone2", "milestone3", "milestone4"] as const;

export default function AboutPageClient({
  team,
  brands,
}: {
  team: TeamMember[];
  brands: Brand[];
}) {
  const { t } = useTranslation();

  return (
    <>
      <PageHero
        titleKey="about.pageTitle"
        breadcrumbKey="about.breadcrumb"
      />

      <section className="section-padding bg-white dark:bg-sop-bg">
        <div className="section-container">
          <div className="grid gap-12 lg:grid-cols-2 items-center">
            <div>
              <h2 className="font-heading text-heading-l text-foreground mb-6 dark:text-sop-foreground">
                {t("about.whoWeAreTitle")}
              </h2>
              <p className="text-muted text-body dark:text-sop-muted">{t("about.whoWeAreText")}</p>
            </div>
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-surface dark:border dark:border-sop-border">
              <Image
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80"
                alt=""
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding bg-primary-light">
        <div className="section-container">
          <div className="rounded-2xl bg-primary p-8 md:p-12 text-white">
            <h2 className="font-heading text-heading-m mb-4">{t("about.philosophyTitle")}</h2>
            <p className="text-white/90 text-body max-w-3xl">{t("about.philosophyText")}</p>
          </div>
        </div>
      </section>

      <section className="section-padding bg-white dark:bg-sop-bg">
        <div className="section-container">
          <SectionHeading
            accentKey="about.valuesTitleAccent"
            restKey="about.valuesTitleRest"
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ key, icon: Icon, color }) => (
              <Card key={key} className="sop-card dark:hover:border-primary/40 dark:hover:shadow-sop-orange">
                <CardHeader>
                  <div className={`mb-2 flex h-12 w-12 items-center justify-center rounded-xl ${color} dark:brightness-90`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="!text-lg">
                    {t(`about.${key}.title`)}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-muted text-sm">{t(`about.${key}.description`)}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <TeamCarousel members={team} />

      <section className="section-padding bg-white dark:bg-sop-bg">
        <div className="section-container">
          <h2 className="font-heading text-heading-m text-center mb-12 dark:text-sop-foreground">{t("about.timelineTitle")}</h2>
          <div className="relative">
            <div className="hidden md:block absolute top-8 left-0 right-0 h-0.5 bg-border-custom dark:bg-sop-border" aria-hidden />
            <div className="grid gap-8 md:grid-cols-4">
              {MILESTONES.map((m) => (
                <div key={m} className="relative text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-white font-bold z-10 relative dark:shadow-sop-orange">
                    {t(`about.${m}.year`)}
                  </div>
                  <h3 className="font-semibold text-foreground dark:text-sop-foreground">{t(`about.${m}.title`)}</h3>
                  <p className="mt-2 text-sm text-muted dark:text-sop-muted">{t(`about.${m}.description`)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <BrandsCarousel brands={brands} />

      <CTABanner />
    </>
  );
}
