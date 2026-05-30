"use client";

import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { gsap } from "gsap";
import { animatePathDraw } from "@/lib/animation";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useIsMobile } from "@/hooks/useIsMobile";
import { usePageContent } from "@/providers/PublicContentProvider";
import { useCmsField } from "@/hooks/useCmsField";
import type { HomeContent } from "@/lib/types/content";

const STEPS = ["step1", "step2", "step3", "step4"] as const;

export function ProcessSection() {
  const { t, i18n } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const isRtl = i18n.language?.startsWith("ar");
  const cms = usePageContent<HomeContent>();
  const cmsActive = Boolean(cms?.process?.headingEN?.trim() || cms?.process?.headingAR?.trim());
  const cmsHeading = useCmsField(cms?.process?.headingEN, cms?.process?.headingAR);
  const cmsAccent = useCmsField(cms?.process?.accentWordEN, cms?.process?.accentWordAR);

  useEffect(() => {
    if (reduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const path = sectionRef.current?.querySelector(
        ".process-connector"
      ) as SVGPathElement | null;
      if (path) {
        animatePathDraw(path, mobile ? 0.8 : 1.4, {
          trigger: sectionRef.current,
          start: "top 75%",
        });
      }

      gsap.fromTo(
        ".step-grid-num, .step-circle",
        { scale: 0, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: mobile ? 0.35 : 0.5,
          stagger: mobile ? 0.12 : 0.2,
          ease: "back.out(2)",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
          },
          delay: 0.5,
        }
      );

      gsap.fromTo(
        ".step-content",
        { opacity: 0, y: mobile ? 16 : 30 },
        {
          opacity: 1,
          y: 0,
          duration: mobile ? 0.4 : 0.5,
          stagger: mobile ? 0.1 : 0.15,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 70%",
          },
          delay: 0.9,
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reduced, mobile]);

  return (
    <section
      ref={sectionRef}
      className="process-section section-padding bg-white dark:bg-sop-surface"
    >
      <div className="section-container">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20 items-center">
          <div className="relative order-2 lg:order-1">
            <div className="aspect-square max-w-md mx-auto rounded-3xl bg-gradient-to-br from-primary/10 to-primary-light flex items-center justify-center p-8 relative">
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none hidden lg:block"
                viewBox="0 0 200 200"
                fill="none"
                aria-hidden
              >
                <path
                  className="process-connector stroke-primary dark:stroke-sop-purple"
                  d={isRtl ? "M180 100 H20" : "M20 100 H180"}
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.4"
                />
              </svg>
              <div className="grid grid-cols-2 gap-4 w-full relative z-10">
                {STEPS.map((step, i) => (
                  <div
                    key={step}
                    className="step-grid-num rounded-xl bg-white p-4 shadow-sm border border-border-custom text-center dark:bg-sop-elevated dark:border-sop-border"
                  >
                    <span className="font-heading text-2xl font-bold text-primary">
                      {i + 1}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <SectionHeading
              accentKey="process.titleAccent"
              restKey="process.titleRest"
              subtitleKey="process.subtitle"
              cmsActive={cmsActive}
              cmsHeading={cmsHeading}
              cmsAccentWord={cmsAccent}
              className="mb-8"
            />
            <ol className="space-y-6">
              {STEPS.map((step, i) => (
                <li key={step} className="step-content flex gap-4">
                  <span className="step-circle flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white font-bold text-sm dark:shadow-sop-orange">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-heading font-semibold text-foreground text-lg dark:text-sop-foreground">
                      {t(`process.${step}.title`)}
                    </h3>
                    <p className="mt-1 text-muted dark:text-sop-muted">
                      {t(`process.${step}.description`)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
