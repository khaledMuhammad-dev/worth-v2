"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Menu } from "lucide-react";
import { motion, useScroll, useMotionValueEvent, LayoutGroup } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LanguageSwitcher } from "@/components/providers/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { usePublicContent } from "@/providers/PublicContentProvider";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", key: "nav.home" },
  { href: "/about", key: "nav.about" },
  { href: "/services", key: "nav.services" },
  { href: "/work", key: "nav.work" },
  { href: "/insights", key: "nav.insights" },
  { href: "/pricing", key: "nav.pricing" },
  { href: "/contact", key: "nav.contact" },
] as const;

export function Navbar() {
  const { t, i18n } = useTranslation();
  const { navigation } = usePublicContent();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => {
    setScrolled(y > 60);
  });

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const headerClass = cn(
    "sticky top-0 z-50 w-full border-b transition-shadow duration-300",
    scrolled
      ? "border-border-custom bg-white/95 backdrop-blur-md shadow-sm dark:border-sop-border dark:bg-sop-overlay/95"
      : "border-transparent bg-transparent dark:border-transparent dark:bg-transparent"
  );

  if (reduced) {
    return (
      <header className="sticky top-0 z-50 w-full border-b border-border-custom bg-white/95 backdrop-blur dark:border-sop-border dark:bg-sop-overlay/95">
        {renderInner()}
      </header>
    );
  }

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
      className={headerClass}
    >
      {renderInner()}
    </motion.header>
  );

  function renderInner() {
    const isAr = i18n.language?.startsWith("ar");
    const navLinks = navigation?.items?.length
      ? navigation.items.map((item) => ({
          href: item.href,
          label: isAr && item.labelAR ? item.labelAR : item.labelEN || item.href,
        }))
      : NAV_LINKS.map(({ href, key }) => ({ href, label: t(key) }));
    const ctaLabel =
      navigation && (isAr ? navigation.ctaLabelAR : navigation.ctaLabelEN)
        ? isAr
          ? navigation.ctaLabelAR
          : navigation.ctaLabelEN
        : t("nav.getStarted");
    const ctaHref = navigation?.ctaUrl?.trim() || "/contact";

    return (
      <div className="section-container">
        <div className="flex h-16 items-center justify-between gap-4 lg:h-20">
          <Link
            href="/"
            data-cursor="hover"
            className="font-heading text-xl font-bold text-foreground shrink-0 dark:text-sop-foreground"
          >
            Worth<span className="text-primary dark:text-primary">.</span>
          </Link>

          <LayoutGroup>
            <nav
              className="hidden lg:flex items-center justify-center gap-1 flex-1"
              aria-label="Main"
            >
              {navLinks.map(({ href, label }) => {
                const active = isActive(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    data-cursor="hover"
                    className={cn(
                      "nav-link px-3 py-2 text-sm font-medium transition-colors rounded-lg relative z-0",
                      active
                        ? "text-primary dark:drop-shadow-[0_0_8px_rgba(249,115,22,0.6)]"
                        : "text-muted hover:text-foreground dark:text-sop-muted dark:hover:text-sop-foreground"
                    )}
                  >
                    {active && !reduced && (
                      <motion.span
                        layoutId="activeNav"
                        className="absolute inset-0 rounded-lg bg-primary-light dark:bg-sop-orange-dim -z-10"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                      />
                    )}
                    {label}
                  </Link>
                );
              })}
            </nav>
          </LayoutGroup>

          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <LanguageSwitcher />
            <ThemeToggle />
            <motion.div
              whileHover={reduced ? undefined : { scale: 1.04 }}
              whileTap={reduced ? undefined : { scale: 0.97 }}
            >
              <Button
                asChild
                className="dark:shadow-sop-orange dark:hover:shadow-[0_0_32px_rgba(249,115,22,0.4)]"
                data-cursor="hover"
              >
                <Link href={ctaHref}>{ctaLabel}</Link>
              </Button>
            </motion.div>
          </div>

          <div className="flex lg:hidden items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu">
                  <Menu className="h-6 w-6 dark:text-sop-foreground" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-[300px] dark:bg-sop-overlay dark:border-sop-border"
              >
                <SheetHeader>
                  <SheetTitle className="font-heading text-left dark:text-sop-foreground">
                    Worth<span className="text-primary">.</span>
                  </SheetTitle>
                </SheetHeader>
                <nav className="mt-8 flex flex-col gap-2" aria-label="Mobile">
                  {navLinks.map(({ href, label }) => (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "px-4 py-3 text-base font-medium rounded-lg transition-colors",
                        isActive(href)
                          ? "text-primary bg-primary-light dark:bg-sop-orange-dim dark:drop-shadow-[0_0_8px_rgba(249,115,22,0.4)]"
                          : "text-foreground hover:bg-surface dark:text-sop-foreground dark:hover:bg-sop-hover"
                      )}
                    >
                      {label}
                    </Link>
                  ))}
                  <div className="mt-4 flex items-center gap-3">
                    <ThemeToggle />
                  </div>
                  <Button asChild className="mt-4 dark:shadow-sop-orange">
                    <Link href={ctaHref} onClick={() => setOpen(false)}>
                      {ctaLabel}
                    </Link>
                  </Button>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    );
  }
}
