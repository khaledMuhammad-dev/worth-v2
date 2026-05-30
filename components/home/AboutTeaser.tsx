"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { gsap } from "gsap";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useIsMobile } from "@/hooks/useIsMobile";

export function AboutTeaser() {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const mobile = useIsMobile();

  useEffect(() => {
    if (reduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".about-illustration",
        { opacity: 0, x: mobile ? 0 : -60, scale: 0.95 },
        {
          opacity: 1,
          x: 0,
          scale: 1,
          duration: mobile ? 0.6 : 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".about-section",
            start: "top 75%",
          },
        }
      );

      gsap.fromTo(
        ".about-body",
        { opacity: 0, y: mobile ? 12 : 20 },
        {
          opacity: 1,
          y: 0,
          duration: mobile ? 0.4 : 0.5,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ".about-body",
            start: "top 80%",
          },
        }
      );

      const stat = sectionRef.current?.querySelector(".stat-number");
      if (stat instanceof HTMLElement) {
        const target = parseInt(stat.dataset.value || "10", 10);
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: mobile ? 1.2 : 2,
          ease: "power2.out",
          scrollTrigger: {
            trigger: stat,
            start: "top 85%",
          },
          onUpdate: () => {
            stat.textContent = `${Math.round(obj.val)}+`;
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reduced, mobile]);

  return (
    <section
      ref={sectionRef}
      className="about-section section-padding bg-surface dark:bg-sop-bg"
    >
      <div className="section-container">
        <div className="grid gap-12 lg:grid-cols-2 items-center">
          <div>
            <SectionHeading
              accentKey="about.teaserTitleAccent"
              restKey="about.teaserTitleRest"
              className="mb-6"
            />
            <p className="about-body text-muted text-body mb-8 dark:text-sop-muted">
              {t("about.teaserText")}
            </p>
            <Button
              asChild
              variant="outline"
              className="dark:border-sop-purple dark:text-sop-purple dark:hover:bg-sop-purple/10"
              data-cursor="hover"
            >
              <Link href="/about">{t("cta.readMore")}</Link>
            </Button>
          </div>
          <div className="about-illustration relative aspect-[4/3] rounded-2xl bg-gradient-to-br from-foreground to-foreground/80 flex items-center justify-center overflow-hidden dark:drop-shadow-[0_0_30px_rgba(197,163,255,0.10)]">
            <div className="text-center text-white p-8">
              <p
                className="stat-number font-heading text-4xl font-bold"
                data-value="10"
              >
                10+
              </p>
              <p className="text-white/70 mt-2">Years of Excellence</p>
            </div>
            <div
              className="absolute top-4 right-4 h-20 w-20 rounded-full bg-primary/30 blur-xl"
              aria-hidden
            />
          </div>
        </div>
      </div>
    </section>
  );
}
