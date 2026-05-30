"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Check, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PricingCardProps {
  planId: "launch" | "growth" | "authority" | "partner";
  price: string;
  featured?: boolean;
}

export function PricingCard({ planId, price, featured }: PricingCardProps) {
  const { t } = useTranslation();
  const features = t(`pricing.${planId}.features`, {
    returnObjects: true,
  }) as string[];

  const included = (feature: string) =>
    !feature.toLowerCase().includes("no ") &&
    !feature.includes("بدون");
    const href = `/contact?package=${encodeURIComponent(planId)}`;

  return (
    <div className="relative flex h-full flex-col pt-5">
      {featured && (
        <Badge
          className="absolute top-0 left-1/2 z-10 -translate-x-1/2 translate-y-[calc(50%-6px)] whitespace-nowrap shadow-sm"
          variant="featured"
        >
          {t("pricing.mostPopular")}
        </Badge>
      )}
      <Card
        className={cn(
          "sop-card relative h-full flex flex-col overflow-hidden",
          featured
            ? "border-primary shadow-md ring-2 ring-primary/20 dark:bg-sop-elevated dark:border-primary dark:shadow-sop-orange before:content-[''] before:absolute before:top-0 before:left-0 before:right-0 before:rounded-t-xl dark:before:block"
            : "dark:hover:border-sop-purple/40 dark:hover:shadow-sop-purple"
        )}
      >
      <CardHeader className="text-center pb-2">
        <CardTitle className="dark:text-sop-foreground">{t(`pricing.${planId}.name`)}</CardTitle>
        <p className="text-sm text-muted mt-2 dark:text-sop-muted">
          {t(`pricing.${planId}.description`)}
        </p>
        <div className="mt-6">
          <span
            className={cn(
              "font-heading text-3xl font-bold text-foreground dark:text-sop-foreground",
              featured && "dark:drop-shadow-[0_0_16px_rgba(249,115,22,0.4)]"
            )}
          >
            {price}
          </span>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col flex-1 pt-4">
        <ul className="space-y-3 flex-1">
          {features.map((feature) => (
            <li key={feature} className="flex items-start gap-3 text-sm">
              {included(feature) ? (
                <Check className="h-5 w-5 shrink-0 text-primary dark:text-sop-cyan" />
              ) : (
                <X className="h-5 w-5 shrink-0 text-muted/50 dark:text-sop-subtle" />
              )}
              <span
                className={cn(
                  included(feature)
                    ? "text-foreground dark:text-sop-foreground"
                    : "text-muted/60 line-through dark:text-sop-subtle"
                )}
              >
                {feature}
              </span>
            </li>
          ))}
        </ul>
        <Button
          asChild
          variant={featured ? "default" : "outline"}
          className={cn(
            "mt-8 w-full",
            featured && "dark:shadow-sop-orange dark:hover:shadow-[0_0_32px_rgba(249,115,22,0.4)]"
          )}
        >
          <Link href={href}>{t("cta.getStarted")}</Link>
        </Button>
      </CardContent>
      </Card>
    </div>
  );
}
