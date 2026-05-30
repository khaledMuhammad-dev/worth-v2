"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ServiceCard } from "@/components/shared/ServiceCard";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useIsMobile } from "@/hooks/useIsMobile";
import { usePageContent } from "@/providers/PublicContentProvider";
import { useCmsField } from "@/hooks/useCmsField";
import type { HomeContent } from "@/lib/types/content";

const HOME_SERVICES = [
  {
    titleKey: "services.marketing.title",
    descriptionKey: "services.marketing.description",
    href: "/services/marketing-media-buying",
    icon: "megaphone",
    iconColor: "bg-yellow-100 text-yellow-600",
  },
  {
    titleKey: "services.brand.title",
    descriptionKey: "services.brand.description",
    href: "/services/brand-identity",
    icon: "palette",
    iconColor: "bg-green-100 text-green-600",
  },
  {
    titleKey: "services.motion.title",
    descriptionKey: "services.motion.description",
    href: "/services/motion-graphics",
    icon: "film",
    iconColor: "bg-purple-100 text-purple-600",
  },
  {
    titleKey: "services.web.title",
    descriptionKey: "services.web.description",
    href: "/services/web-development",
    icon: "code",
    iconColor: "bg-red-100 text-red-600",
  },
];

export function ServicesOverview() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const cms = usePageContent<HomeContent>();
  const cmsActive = Boolean(cms?.services?.headingEN?.trim() || cms?.services?.headingAR?.trim());
  const cmsHeading = useCmsField(cms?.services?.headingEN, cms?.services?.headingAR);
  const cmsAccent = useCmsField(cms?.services?.accentWordEN, cms?.services?.accentWordAR);

  useEffect(() => {
    if (reduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".services-heading-wrap h2",
        { opacity: 0, y: mobile ? 16 : 28 },
        {
          opacity: 1,
          y: 0,
          duration: mobile ? 0.45 : 0.6,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".services-heading-wrap",
            start: "top 85%",
          },
        }
      );

      gsap.fromTo(
        ".service-card",
        { opacity: 0, y: mobile ? 30 : 60, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          stagger: mobile ? 0.08 : 0.1,
          duration: mobile ? 0.5 : 0.65,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".services-grid",
            start: "top 80%",
          },
        }
      );

      gsap.fromTo(
        ".icon-box",
        { rotation: -15, opacity: 0, scale: 0.7 },
        {
          rotation: 0,
          opacity: 1,
          scale: 1,
          duration: 0.5,
          stagger: 0.1,
          ease: "back.out(1.7)",
          scrollTrigger: {
            trigger: ".services-grid",
            start: "top 80%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reduced, mobile]);

  return (
    <section
      ref={sectionRef}
      className="services-section section-padding bg-surface dark:bg-sop-bg"
    >
      <div className="section-container">
        <div className="services-heading-wrap">
          <SectionHeading
            accentKey="services.sectionTitleAccent"
            restKey="services.sectionTitleRest"
            subtitleKey="services.sectionSubtitle"
            cmsActive={cmsActive}
            cmsHeading={cmsHeading}
            cmsAccentWord={cmsAccent}
            className="services-heading [&_h2]:services-heading"
          />
        </div>
        <div className="services-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOME_SERVICES.map((service) => (
            <ServiceCard key={service.href} {...service} />
          ))}
        </div>
      </div>
    </section>
  );
}
