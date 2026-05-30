"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useIsMobile } from "@/hooks/useIsMobile";

export function CustomCursor() {
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const cursorRef = useRef<HTMLDivElement>(null);
  const [overPrimary, setOverPrimary] = useState(false);

  useEffect(() => {
    if (reduced || mobile) return;

    const cursor = cursorRef.current;
    if (!cursor) return;

    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const ticker = () => {
      cursorX += (mouseX - cursorX) * 0.12;
      cursorY += (mouseY - cursorY) * 0.12;
      gsap.set(cursor, {
        x: cursorX,
        y: cursorY,
        xPercent: -50,
        yPercent: -50,
      });
    };

    const onEnterHover = () => {
      gsap.to(cursor, { scale: 2.5, duration: 0.3, ease: "power2.out" });
    };
    const onLeaveHover = () => {
      gsap.to(cursor, { scale: 1, duration: 0.3, ease: "power2.out" });
    };

    const hoverEls = document.querySelectorAll('[data-cursor="hover"]');
    hoverEls.forEach((el) => {
      el.addEventListener("mouseenter", onEnterHover);
      el.addEventListener("mouseleave", onLeaveHover);
    });

    const primarySections = document.querySelectorAll(
      "footer, .cta-banner, .bg-primary"
    );
    const onSectionMove = (e: MouseEvent) => {
      let onPrimary = false;
      primarySections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        if (
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom
        ) {
          onPrimary = true;
        }
      });
      setOverPrimary(onPrimary);
    };

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mousemove", onSectionMove);
    gsap.ticker.add(ticker);

    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mousemove", onSectionMove);
      gsap.ticker.remove(ticker);
      hoverEls.forEach((el) => {
        el.removeEventListener("mouseenter", onEnterHover);
        el.removeEventListener("mouseleave", onLeaveHover);
      });
    };
  }, [reduced, mobile]);

  if (reduced || mobile) return null;

  return (
    <div
      ref={cursorRef}
      className={`cursor-dot fixed top-0 left-0 z-[9998] pointer-events-none hidden md:block h-3 w-3 rounded-full mix-blend-difference ${
        overPrimary ? "bg-white/80" : "bg-sop-purple/80 dark:bg-sop-purple/80 bg-foreground/90"
      }`}
      aria-hidden
    />
  );
}
