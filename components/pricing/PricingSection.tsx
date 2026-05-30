"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { Check, X } from "lucide-react";
import type { PricingContent } from "@/schemas/content/pricing.schema";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface PricingSectionProps {
  data: PricingContent;
}

type CurrencyEntry = PricingContent["currencies"][string];

function formatDisplayPrice(basePrice: number, currency: CurrencyEntry): string {
  const value = Math.round(basePrice * currency.rate);
  return `${currency.symbol} ${value.toLocaleString()}`;
}

export function PricingSection({ data }: PricingSectionProps) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const isAr = i18n.language?.startsWith("ar");

  const activeCurrencies = useMemo(
    () =>
      Object.entries(data.currencies)
        .filter(([, c]) => c.isActive)
        .map(([code, c]) => ({ code, ...c })),
    [data.currencies]
  );

  const defaultCode =
    activeCurrencies.find((c) => c.isDefault)?.code ??
    activeCurrencies[0]?.code ??
    "EGP";

  const [selectedCode, setSelectedCode] = useState(defaultCode);

  const selectedCurrency =
    activeCurrencies.find((c) => c.code === selectedCode) ?? activeCurrencies[0];

  const packages = useMemo(
    () =>
      [...data.packages]
        .filter((p) => p.isActive)
        .sort((a, b) => a.order - b.order),
    [data.packages]
  );

  const noteText = isAr ? data.note.AR : data.note.EN;

  function pick<T extends string | undefined>(en: T, ar: T): T {
    return (isAr ? ar : en) ?? en;
  }

  return (
    <div className="space-y-16">
      {activeCurrencies.length > 1 && (
        <div className="flex justify-center">
          <div className="flex rounded-lg border border-border-custom bg-surface p-1 dark:bg-sop-surface dark:border-sop-border">
            {activeCurrencies.map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() => setSelectedCode(c.code)}
                className={cn(
                  "rounded-md px-4 py-2 text-sm font-semibold transition-colors",
                  selectedCode === c.code
                    ? "bg-primary text-white dark:bg-sop-elevated dark:text-sop-foreground dark:border dark:border-sop-purple/50"
                    : "text-muted hover:text-foreground dark:text-sop-muted dark:hover:text-sop-foreground"
                )}
              >
                {c.code}
              </button>
            ))}
          </div>
        </div>
      )}

      <div
        className={cn(
          "grid gap-8",
          packages.length >= 4
            ? "md:grid-cols-2 xl:grid-cols-4"
            : packages.length === 3
              ? "md:grid-cols-2 lg:grid-cols-3"
              : packages.length === 2
                ? "md:grid-cols-2"
                : "max-w-md mx-auto"
        )}
      >
        {packages.map((pkg) => {
          const featured = pkg.featured;
          const name = pick(pkg.nameEN, pkg.nameAR);
          const description = pick(pkg.descriptionEN, pkg.descriptionAR);
          const billing = pick(pkg.billingEN, pkg.billingAR);
          const delivery = pick(pkg.deliveryEN, pkg.deliveryAR);
          const badge = pick(pkg.badgeEN, pkg.badgeAR);
          const ctaLabel = pick(pkg.ctaLabelEN, pkg.ctaLabelAR);
          const features = isAr ? pkg.featuresAR : pkg.featuresEN;
          const excluded = isAr ? pkg.excludedAR : pkg.excludedEN;
          const excludedSet = new Set(excluded);

          const price =
            selectedCurrency != null
              ? formatDisplayPrice(pkg.basePrice, selectedCurrency)
              : String(pkg.basePrice);

          const href = `${pkg.ctaHref}?package=${encodeURIComponent(pkg.id)}`;

          return (
            <div key={pkg.id} className="relative flex h-full flex-col pt-5">
              {featured && (
                <Badge
                  className="absolute top-0 left-1/2 z-10 -translate-x-1/2 translate-y-[calc(50%-6px)] whitespace-nowrap shadow-sm"
                  variant="featured"
                >
                  {badge || t("pricing.mostPopular")}
                </Badge>
              )}

              <Card
                className={cn(
                  "sop-card relative flex h-full flex-col overflow-hidden dark:bg-sop-surface dark:border-sop-border",
                  featured
                    ? "border-primary shadow-md ring-2 ring-primary/20 dark:border-primary dark:bg-sop-elevated"
                    : "dark:hover:border-sop-purple/40 dark:hover:shadow-sop-purple"
                )}
              >
              <CardHeader className="pb-2 text-center">
                <CardTitle className="dark:text-sop-foreground">{name}</CardTitle>
                <p className="mt-2 text-sm text-muted dark:text-sop-muted">{description}</p>
                <div className="mt-6">
                  <span
                    className={cn(
                      "font-heading text-3xl font-bold text-foreground dark:text-sop-foreground",
                      featured && "dark:drop-shadow-[0_0_16px_rgba(249,115,22,0.4)]"
                    )}
                  >
                    {price}
                  </span>
                  {billing && (
                    <p className="mt-1 text-xs text-muted dark:text-sop-muted">{billing}</p>
                  )}
                  {delivery && (
                    <p className="mt-0.5 text-xs text-muted dark:text-sop-subtle">{delivery}</p>
                  )}
                </div>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col pt-4">
                <ul className="flex-1 space-y-3">
                  {features.map((feature) => {
                    const isExcluded = excludedSet.has(feature);
                    return (
                      <li key={feature} className="flex items-start gap-3 text-sm">
                        {isExcluded ? (
                          <X className="h-5 w-5 shrink-0 text-muted/50 dark:text-sop-subtle" />
                        ) : (
                          <Check className="h-5 w-5 shrink-0 text-primary dark:text-sop-cyan" />
                        )}
                        <span
                          className={cn(
                            isExcluded
                              ? "text-muted/60 line-through dark:text-sop-subtle"
                              : "text-foreground dark:text-sop-foreground"
                          )}
                        >
                          {feature}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <Button
                  type="button"
                  variant={featured ? "default" : "outline"}
                  className={cn(
                    "mt-8 w-full",
                    featured &&
                      "dark:shadow-sop-orange dark:hover:shadow-[0_0_32px_rgba(249,115,22,0.4)]"
                  )}
                  onClick={() => router.push(href)}
                >
                  {ctaLabel}
                </Button>
              </CardContent>
              </Card>
            </div>
          );
        })}
      </div>

      {noteText?.trim() && (
        <p className="text-center text-sm text-muted dark:text-sop-muted max-w-2xl mx-auto">
          {noteText}
        </p>
      )}

      {data.faq.length > 0 && (
        <div className="max-w-3xl mx-auto w-full">
          <h2 className="font-heading text-heading-m text-center mb-10 dark:text-sop-foreground">
            {t("pricing.faqTitle")}
          </h2>
          <Accordion type="single" collapsible className="w-full">
            {data.faq.map((item) => (
              <AccordionItem key={item.id} value={item.id}>
                <AccordionTrigger>
                  {pick(item.questionEN, item.questionAR)}
                </AccordionTrigger>
                <AccordionContent>{pick(item.answerEN, item.answerAR)}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      )}
    </div>
  );
}
