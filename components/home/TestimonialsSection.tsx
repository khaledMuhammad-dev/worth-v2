"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { TestimonialCard } from "@/components/shared/TestimonialCard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePageContent } from "@/providers/PublicContentProvider";
import { useCmsField } from "@/hooks/useCmsField";
import type { HomeContent } from "@/lib/types/content";

const TESTIMONIALS = ["t1", "t2", "t3"] as const;

export function TestimonialsSection() {
  const { i18n } = useTranslation();
  const [active, setActive] = useState(0);
  const isRtl = i18n.language?.startsWith("ar");
  const cms = usePageContent<HomeContent>();
  const cmsActive = Boolean(cms?.testimonials?.headingEN?.trim() || cms?.testimonials?.headingAR?.trim());
  const cmsHeading = useCmsField(cms?.testimonials?.headingEN, cms?.testimonials?.headingAR);
  const cmsAccent = useCmsField(cms?.testimonials?.accentWordEN, cms?.testimonials?.accentWordAR);

  const prev = () => setActive((a) => (a === 0 ? 2 : a - 1));
  const next = () => setActive((a) => (a === 2 ? 0 : a + 1));

  return (
    <section className="testimonials-section section-padding bg-white dark:bg-sop-bg">
      <div className="section-container">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12">
          <SectionHeading
            accentKey="testimonials.titleAccent"
            restKey="testimonials.titleRest"
            subtitleKey="testimonials.subtitle"
            cmsActive={cmsActive}
            cmsHeading={cmsHeading}
            cmsAccentWord={cmsAccent}
            className="mb-0"
          />
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={prev} aria-label="Previous">
              <ChevronLeft className={cn("h-5 w-5", isRtl && "rotate-180")} />
            </Button>
            <Button variant="outline" size="icon" onClick={next} aria-label="Next">
              <ChevronRight className={cn("h-5 w-5", isRtl && "rotate-180")} />
            </Button>
          </div>
        </div>
        <div className="hidden md:grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((id, i) => (
            <TestimonialCard key={id} id={id} index={i} />
          ))}
        </div>
        <div className="md:hidden">
          <TestimonialCard id={TESTIMONIALS[active]} index={active} />
          <div className="flex justify-center gap-2 mt-4">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActive(i)}
                className={cn(
                  "h-2 rounded-full transition-all",
                  i === active ? "w-6 bg-primary" : "w-2 bg-border-custom dark:bg-sop-border"
                )}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
