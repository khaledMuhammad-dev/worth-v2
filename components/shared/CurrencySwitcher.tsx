"use client";

import { cn } from "@/lib/utils";
import type { Currency } from "@/lib/data";

interface CurrencySwitcherProps {
  value: Currency;
  onChange: (currency: Currency) => void;
  className?: string;
}

const CURRENCIES: Currency[] = ["EGP", "USD", "SAR"];

export function CurrencySwitcher({
  value,
  onChange,
  className,
}: CurrencySwitcherProps) {
  return (
    <div className={cn("flex flex-col sm:flex-row sm:items-center gap-3", className)}>

      <div className="flex rounded-lg border border-border-custom bg-surface p-1 dark:bg-sop-surface dark:border-sop-border">
        {CURRENCIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onChange(c)}
            className={cn(
              "rounded-md px-4 py-2 text-sm font-semibold transition-colors",
              value === c
                ? "bg-primary text-white dark:bg-sop-elevated dark:text-sop-foreground dark:border dark:border-sop-purple/50"
                : "text-muted hover:text-foreground dark:text-sop-muted dark:hover:text-sop-foreground"
            )}
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
