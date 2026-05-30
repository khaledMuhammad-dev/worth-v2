"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { gsap } from "gsap";
import { Button } from "@/components/ui/button";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { usePageContent } from "@/providers/PublicContentProvider";
import { useCmsField } from "@/hooks/useCmsField";
import { CmsHeadingWithAccent } from "@/lib/cms-heading";
import type { HomeContent } from "@/lib/types/content";

export function CTABanner() {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const cms = usePageContent<HomeContent>();
  const cmsHeading = useCmsField(cms?.cta?.headingEN, cms?.cta?.headingAR);
  const cmsAccent = useCmsField(cms?.cta?.accentWordEN, cms?.cta?.accentWordAR);
  const cmsButton = useCmsField(cms?.cta?.buttonEN, cms?.cta?.buttonAR, "cta.contactUs");
  const buttonHref = cms?.cta?.buttonHref?.trim() || "/contact";
  const hasCmsCta = Boolean(cms?.cta?.headingEN?.trim() || cms?.cta?.headingAR?.trim());

  useEffect(() => {
    if (reduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        [".cta-heading", ".cta-sub", ".cta-btn-wrap"],
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.15,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 85%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reduced]);

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (reduced) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    gsap.to(el, { x: x * 0.3, y: y * 0.3, duration: 0.3, ease: "power2.out" });
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (reduced) return;
    gsap.to(e.currentTarget, {
      x: 0,
      y: 0,
      duration: 0.5,
      ease: "elastic.out(1, 0.5)",
    });
  };

  return (
    <section
      ref={sectionRef}
      className="cta-banner w-full bg-primary rounded-none cta-banner-shimmer sop-grid dark:bg-[linear-gradient(90deg,#F97316,#EA6C00,#FF8C00,#F97316)] dark:bg-[length:200%_100%] dark:animate-sop-shimmer"
    >
      <div className="section-container py-12 md:py-16">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="cta-heading font-heading text-heading-m text-white max-w-xl">
              {hasCmsCta ? (
                <CmsHeadingWithAccent
                  heading={cmsHeading}
                  accentWord={cmsAccent}
                  accentClassName="text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.4)]"
                  caseInsensitive
                />
              ) : (
                t("cta.bannerTitle")
              )}
            </h2>
            <p className="cta-sub mt-2 text-white/80 text-body">
              {t("cta.bannerSubtitle")}
            </p>
          </div>
          <div className="cta-btn-wrap shrink-0">
            <Button
              variant="whiteOutline"
              size="lg"
              asChild
              className="dark:border-white dark:text-white dark:hover:bg-white dark:hover:text-primary"
            >
              <Link
                href={buttonHref}
                className="cta-btn inline-block"
                data-cursor="hover"
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
              >
                {cmsButton}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
