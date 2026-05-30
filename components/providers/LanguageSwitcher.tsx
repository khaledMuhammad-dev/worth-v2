"use client";

import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ className }: { className?: string }) {
  const { i18n } = useTranslation();
  const current = i18n.language?.startsWith("ar") ? "ar" : "en";

  const switchLang = (lng: "en" | "ar") => {
    i18n.changeLanguage(lng);
  };

  return (
    <div
      className={cn(
        "flex items-center rounded-full border border-border-custom bg-surface p-0.5 text-xs font-semibold dark:border-sop-border dark:bg-sop-surface",
        className
      )}
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={() => switchLang("en")}
        className={cn(
          "rounded-full px-3 py-1.5 transition-colors",
          current === "en"
            ? "bg-primary text-white"
            : "text-muted hover:text-foreground dark:text-sop-muted dark:hover:text-sop-purple"
        )}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => switchLang("ar")}
        className={cn(
          "rounded-full px-3 py-1.5 transition-colors",
          current === "ar"
            ? "bg-primary text-white"
            : "text-muted hover:text-foreground dark:text-sop-muted dark:hover:text-sop-purple"
        )}
      >
        AR
      </button>
    </div>
  );
}
