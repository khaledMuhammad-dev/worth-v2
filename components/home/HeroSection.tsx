"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import { Button } from "@/components/ui/button";
import { DecorativeDots } from "@/components/shared/DecorativeDots";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useIsMobile } from "@/hooks/useIsMobile";
import { usePageContent } from "@/providers/PublicContentProvider";
import { useCmsField } from "@/hooks/useCmsField";
import { CmsHeadingWithAccent } from "@/lib/cms-heading";
import type { HomeContent } from "@/lib/types/content";

export function HeroSection() {
  const { t } = useTranslation();
  const cms = usePageContent<HomeContent>();
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-heading-line",
        { opacity: 0, y: mobile ? 20 : 50 },
        {
          opacity: 1,
          y: 0,
          duration: mobile ? 0.5 : 0.7,
          stagger: 0.12,
          ease: "power4.out",
          delay: 0.3,
        }
      );

      gsap.fromTo(
        ".accent-word",
        { opacity: 0, y: mobile ? 16 : 40, scale: 0.95 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: mobile ? 0.45 : 0.65,
          ease: "power4.out",
          delay: 0.55,
        }
      );

      gsap.to(".accent-word", {
        textShadow: "0 0 20px rgba(249, 115, 22, 0.6)",
        repeat: -1,
        yoyo: true,
        duration: 2,
        ease: "sine.inOut",
        delay: 1.2,
      });

      gsap.fromTo(
        [".hero-sub", ".hero-ctas"],
        { opacity: 0, y: mobile ? 16 : 30 },
        {
          opacity: 1,
          y: 0,
          duration: mobile ? 0.45 : 0.6,
          stagger: 0.15,
          delay: 0.9,
          ease: "power2.out",
        }
      );

      gsap.fromTo(
        ".hero-illustration",
        { opacity: 0, x: mobile ? 0 : 80 },
        {
          opacity: 1,
          x: 0,
          duration: mobile ? 0.6 : 0.9,
          delay: 0.4,
          ease: "power3.out",
        }
      );

      gsap.utils.toArray<HTMLElement>(".dot").forEach((dot, i) => {
        gsap.to(dot, {
          y: `random(${mobile ? -8 : -15}, ${mobile ? 8 : 15})`,
          x: `random(${mobile ? -6 : -10}, ${mobile ? 6 : 10})`,
          duration: `random(${mobile ? 1.5 : 2}, ${mobile ? 2.5 : 4})`,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: i * 0.2,
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reduced, mobile, t]);

  useEffect(() => {
    if (reduced || mobile) return;

    const onMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 20;
      const y = (e.clientY / window.innerHeight - 0.5) * 12;
      gsap.to(".hero-illustration", {
        x,
        y,
        duration: 0.6,
        ease: "power1.out",
      });
    };

    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [reduced, mobile]);

  const cmsTitle = useCmsField(cms?.hero?.headingEN, cms?.hero?.headingAR);
  const cmsAccent = useCmsField(cms?.hero?.accentWordEN, cms?.hero?.accentWordAR);
  const cmsSubtitle = useCmsField(cms?.hero?.subheadingEN, cms?.hero?.subheadingAR);
  const cmsCtaLabel = useCmsField(cms?.hero?.primaryCtaEN, cms?.hero?.primaryCtaAR, "cta.getStarted");
  const cmsSecondaryCta = useCmsField(cms?.hero?.secondaryCtaEN, cms?.hero?.secondaryCtaAR, "cta.seeOurWork");
  const ctaHref = cms?.hero?.primaryCtaHref?.trim() || "/contact";
  const secondaryCtaHref = cms?.hero?.secondaryCtaHref?.trim() || "/work";

  const hasCmsHeading = Boolean(cms?.hero?.headingEN?.trim() || cms?.hero?.headingAR?.trim());

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-white section-padding dark:bg-sop-bg sop-texture sop-grid glow-section"
    >
      <div
        className="pointer-events-none absolute top-0 left-0 right-0 h-[600px] z-0 hidden dark:block bg-[radial-gradient(ellipse_at_center_top,rgba(197,163,255,0.06)_0%,transparent_70%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute bottom-0 right-0 h-40 w-40 hidden dark:block blur-[80px] bg-[rgba(249,115,22,0.12)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-sop-purple/5 blur-3xl hidden dark:block"
        aria-hidden
      />
      <DecorativeDots />
      <div className="section-container relative z-10">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
          <div>
            <h1 className="font-heading text-heading-xl text-foreground dark:text-sop-foreground">
              {hasCmsHeading ? (
                <span className="hero-heading-line block">
                  <CmsHeadingWithAccent
                    heading={cmsTitle}
                    accentWord={cmsAccent}
                    caseInsensitive
                  />
                </span>
              ) : (
                <>
                  <span className="hero-heading-line block">{t("hero.titleRest")}</span>
                  <span className="hero-heading-line block">
                    <span className="hero-accent accent-word dark:text-primary dark:drop-shadow-[0_0_20px_rgba(249,115,22,0.5)]">
                      {t("hero.titleAccent")}
                    </span>
                    .
                  </span>
                </>
              )}
            </h1>
            <p className="hero-sub mt-6 max-w-lg text-muted text-body dark:text-sop-muted">
              {cmsSubtitle || t("hero.subtitle")}
            </p>
            <div className="hero-ctas mt-8 flex flex-wrap gap-4">
              <Button
                asChild
                size="lg"
                className="dark:shadow-sop-orange dark:hover:shadow-[0_0_32px_rgba(249,115,22,0.4)]"
                data-cursor="hover"
              >
                <Link href={ctaHref}>{cmsCtaLabel}</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="dark:border-sop-purple dark:text-sop-purple dark:hover:bg-sop-purple/10"
                data-cursor="hover"
              >
                <Link href={secondaryCtaHref}>{cmsSecondaryCta}</Link>
              </Button>
            </div>
          </div>
          <div className="relative flex justify-center lg:justify-end">
            <motion.div
              className="hero-illustration relative w-full max-w-md aspect-square dark:drop-shadow-[0_0_50px_rgba(197,163,255,0.15)]"
              animate={reduced ? undefined : { y: [0, -10, 0] }}
              transition={
                reduced
                  ? undefined
                  : { duration: 3, repeat: Infinity, ease: "easeInOut" }
              }
            >
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-primary-light to-primary/20 dark:from-sop-elevated/50 dark:to-sop-purple/10" />
              <motion.div
                className="hero-float-card absolute inset-4 rounded-2xl bg-white shadow-xl border border-border-custom flex items-center justify-center dark:bg-sop-surface dark:border-sop-border dark:shadow-sop-card"
                animate={reduced ? undefined : { y: [0, -8, 0] }}
                transition={
                  reduced
                    ? undefined
                    : {
                        duration: 3.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 0.5,
                      }
                }
              >
                <div className="text-center p-8">
                  <div className="mx-auto mb-4 h-20 w-20 rounded-2xl bg-primary flex items-center justify-center dark:shadow-sop-orange">
                    <span className="font-heading text-3xl font-bold text-white">W</span>
                  </div>
                  <p className="font-heading text-xl font-bold text-foreground dark:text-sop-foreground">
                    Worth
                  </p>
                  <p className="text-sm text-muted mt-2 dark:text-sop-muted">
                    {t("hero.tagline")}
                  </p>
                </div>
              </motion.div>
              <div
                className="absolute -top-4 -right-4 h-16 w-16 rounded-xl bg-yellow-100 rotate-12 shadow-lg dark:opacity-85"
                aria-hidden
              />
              <div
                className="absolute -bottom-4 -left-4 h-14 w-14 rounded-xl bg-purple-100 -rotate-6 shadow-lg dark:opacity-85"
                aria-hidden
              />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
