"use client";

import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { CmsHeadingWithAccent } from "@/lib/cms-heading";

interface SectionHeadingProps {
  accentKey: string;
  restKey: string;
  subtitleKey?: string;
  className?: string;
  align?: "left" | "center";
  cmsActive?: boolean;
  cmsHeading?: string;
  cmsAccentWord?: string;
}

export function SectionHeading({
  accentKey,
  restKey,
  subtitleKey,
  className,
  align = "left",
  cmsActive = false,
  cmsHeading,
  cmsAccentWord,
}: SectionHeadingProps) {
  const { t } = useTranslation();

  return (
    <div
      className={cn(
        "mb-12 md:mb-16",
        align === "center" && "text-center",
        className
      )}
    >
      <h2 className="font-heading text-heading-l text-foreground dark:text-sop-foreground">
        {cmsActive && cmsHeading ? (
          <CmsHeadingWithAccent
            heading={cmsHeading}
            accentWord={cmsAccentWord}
            caseInsensitive
          />
        ) : (
          <>
            <span className="text-primary dark:drop-shadow-[0_0_12px_rgba(249,115,22,0.4)]">
              {t(accentKey)}
            </span>{" "}
            {t(restKey)}
          </>
        )}
      </h2>
      {subtitleKey && (
        <p className="mt-4 max-w-2xl text-muted text-body dark:text-sop-muted">
          {t(subtitleKey)}
        </p>
      )}
    </div>
  );
}
