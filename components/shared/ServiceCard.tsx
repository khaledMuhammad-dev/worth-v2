"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import {
  Megaphone,
  Palette,
  Film,
  Code,
  PenLine,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, LucideIcon> = {
  megaphone: Megaphone,
  palette: Palette,
  film: Film,
  code: Code,
  pen: PenLine,
};

interface ServiceCardProps {
  titleKey: string;
  descriptionKey: string;
  href: string;
  icon: string;
  iconColor: string;
}

export function ServiceCard({
  titleKey,
  descriptionKey,
  href,
  icon,
  iconColor,
}: ServiceCardProps) {
  const { t, i18n } = useTranslation();
  const reduced = useReducedMotion();
  const Icon = ICON_MAP[icon] || Megaphone;
  const isRtl = i18n.language?.startsWith("ar");

  const Wrapper = reduced ? "div" : motion.div;
  const wrapperProps = reduced
    ? { className: "service-card h-full" }
    : {
        className: "service-card h-full",
        whileHover: {
          y: -6,
          boxShadow: "0 12px 40px rgba(249,115,22,0.15)",
        },
        transition: { duration: 0.25, ease: "easeOut" as const },
      };

  return (
    <Wrapper {...wrapperProps}>
      <Card className="sop-card group h-full flex flex-col dark:hover:border-sop-purple/40 dark:hover:shadow-sop-purple">
        <CardHeader>
          <div
            className={cn(
              "icon-box mb-4 flex h-12 w-12 items-center justify-center rounded-xl",
              iconColor,
              "dark:opacity-80 dark:brightness-110"
            )}
          >
            <Icon className="h-6 w-6" />
          </div>
          <CardTitle className="text-heading-m !text-xl dark:text-sop-foreground">
            {t(titleKey)}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col flex-1 pt-0">
          <p className="text-muted flex-1 dark:text-sop-muted">{t(descriptionKey)}</p>
          <Link
            href={href}
            data-cursor="hover"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-dark transition-colors dark:text-sop-purple dark:hover:text-primary"
          >
            {t("cta.learnMore")}
            <ArrowRight
              className={cn(
                "h-4 w-4 transition-transform group-hover:translate-x-1",
                isRtl && "rotate-180 group-hover:-translate-x-1"
              )}
            />
          </Link>
        </CardContent>
      </Card>
    </Wrapper>
  );
}
