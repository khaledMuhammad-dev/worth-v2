"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import { Facebook, Instagram, Linkedin, Twitter } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

const SOCIAL = [
  { href: "#", icon: Facebook, label: "Facebook" },
  { href: "#", icon: Instagram, label: "Instagram" },
  { href: "#", icon: Linkedin, label: "LinkedIn" },
  { href: "#", icon: Twitter, label: "Twitter" },
];

export function Footer() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();
  const footerRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || !footerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".footer-logo",
        { opacity: 0, scale: 0.8 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.6,
          ease: "back.out(1.5)",
          scrollTrigger: {
            trigger: footerRef.current,
            start: "top 90%",
          },
        }
      );

      gsap.fromTo(
        ".footer-col",
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.1,
          duration: 0.55,
          ease: "power2.out",
          scrollTrigger: {
            trigger: footerRef.current,
            start: "top 90%",
          },
        }
      );
    }, footerRef);

    return () => ctx.revert();
  }, [reduced]);

  const SocialLink = ({
    href,
    icon: Icon,
    label,
  }: {
    href: string;
    icon: typeof Facebook;
    label: string;
  }) => {
    const className = cn(
      "flex h-10 w-10 items-center justify-center rounded-xl transition-colors",
      "bg-white/10 hover:bg-white/20 hover:text-white",
      "dark:bg-sop-elevated dark:border dark:border-sop-border dark:text-sop-muted",
      "dark:hover:border-primary/50 dark:hover:text-primary dark:hover:shadow-sop-orange"
    );

    if (reduced) {
      return (
        <a href={href} aria-label={label} className={className}>
          <Icon className="h-5 w-5" />
        </a>
      );
    }
    return (
      <motion.a
        href={href}
        aria-label={label}
        data-cursor="hover"
        whileHover={{ scale: 1.2, rotate: 8 }}
        whileTap={{ scale: 0.9 }}
        transition={{ type: "spring", stiffness: 400, damping: 15 }}
        className={className}
      >
        <Icon className="h-5 w-5" />
      </motion.a>
    );
  };

  return (
    <footer
      ref={footerRef}
      className={cn(
        "bg-primary text-white",
        "dark:bg-sop-bg dark:text-sop-foreground dark:border-t dark:border-sop-border"
      )}
    >
      <div className="section-container py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="footer-col lg:col-span-1">
            <Link
              href="/"
              data-cursor="hover"
              className="footer-logo font-heading text-2xl font-bold text-white dark:text-sop-foreground inline-block"
            >
              Worth
              <span className="opacity-80 dark:text-primary">.</span>
            </Link>
            <p className="mt-4 text-sm text-white/80 max-w-xs dark:text-sop-muted">
              {t("footer.tagline")}
            </p>
            <div className="mt-6 flex gap-3">
              {SOCIAL.map((s) => (
                <SocialLink key={s.label} {...s} />
              ))}
            </div>
          </div>

          <div className="footer-col">
            <h3 className="font-semibold mb-4 dark:text-sop-foreground">
              {t("footer.company")}
            </h3>
            <ul className="space-y-3 text-sm text-white/80 dark:text-sop-muted">
              <li>
                <Link
                  href="/about"
                  className="hover:text-white transition-colors dark:hover:text-sop-purple"
                  data-cursor="hover"
                >
                  {t("footer.about")}
                </Link>
              </li>
              <li>
                <Link
                  href="/work"
                  className="hover:text-white transition-colors dark:hover:text-sop-purple"
                  data-cursor="hover"
                >
                  {t("nav.work")}
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-white transition-colors dark:hover:text-sop-purple"
                  data-cursor="hover"
                >
                  {t("footer.contact")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="font-semibold mb-4 dark:text-sop-foreground">
              {t("footer.services")}
            </h3>
            <ul className="space-y-3 text-sm text-white/80 dark:text-sop-muted">
              <li>
                <Link
                  href="/services/marketing-media-buying"
                  className="hover:text-white transition-colors dark:hover:text-sop-purple"
                  data-cursor="hover"
                >
                  {t("footer.marketing")}
                </Link>
              </li>
              <li>
                <Link
                  href="/services/brand-identity"
                  className="hover:text-white transition-colors dark:hover:text-sop-purple"
                  data-cursor="hover"
                >
                  {t("footer.brand")}
                </Link>
              </li>
              <li>
                <Link
                  href="/services/motion-graphics"
                  className="hover:text-white transition-colors dark:hover:text-sop-purple"
                  data-cursor="hover"
                >
                  {t("footer.motion")}
                </Link>
              </li>
              <li>
                <Link
                  href="/services/web-development"
                  className="hover:text-white transition-colors dark:hover:text-sop-purple"
                  data-cursor="hover"
                >
                  {t("footer.web")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="font-semibold mb-4 dark:text-sop-foreground">
              {t("footer.resources")}
            </h3>
            <ul className="space-y-3 text-sm text-white/80 dark:text-sop-muted">
              <li>
                <Link
                  href="/insights"
                  className="hover:text-white transition-colors dark:hover:text-sop-purple"
                  data-cursor="hover"
                >
                  {t("footer.insights")}
                </Link>
              </li>
              <li>
                <Link
                  href="/pricing"
                  className="hover:text-white transition-colors dark:hover:text-sop-purple"
                  data-cursor="hover"
                >
                  {t("footer.pricing")}
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-white transition-colors dark:hover:text-sop-purple"
                  data-cursor="hover"
                >
                  {t("footer.privacy")}
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="hover:text-white transition-colors dark:hover:text-sop-purple"
                  data-cursor="hover"
                >
                  {t("footer.terms")}
                </Link>
              </li>
              <li>
                <Link
                  href="/cookies"
                  className="hover:text-white transition-colors dark:hover:text-sop-purple"
                  data-cursor="hover"
                >
                  {t("footer.cookies")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8 bg-white/20 dark:bg-sop-border" />

        <p className="text-center text-sm text-white/70 dark:text-sop-subtle">
          {t("footer.copyright", { year })}
        </p>
      </div>
    </footer>
  );
}
