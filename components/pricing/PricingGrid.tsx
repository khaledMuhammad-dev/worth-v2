"use client";

import { useState } from "react";
import { PRICING_PLANS, formatPrice, type Currency } from "@/lib/data";
import { CurrencySwitcher } from "@/components/shared/CurrencySwitcher";
import { PricingCard } from "@/components/shared/PricingCard";

export function PricingGrid({ showSwitcher = true }: { showSwitcher?: boolean }) {
  const [currency, setCurrency] = useState<Currency>("EGP");

  return (
    <div>
      {showSwitcher && (
        <div className="mb-10 flex justify-center">
          <CurrencySwitcher value={currency} onChange={setCurrency} />
        </div>
      )}
      <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-4">
        {PRICING_PLANS.map((plan) => (
          <PricingCard
            key={plan.id}
            planId={plan.id}
            price={formatPrice(plan.priceEGP, currency, plan.monthly)}
            featured={plan.featured}
          />
        ))}
      </div>
    </div>
  );
}
