"use client";

import { useEffect, useState } from "react";
import { gsap } from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const SESSION_KEY = "worth-session-loaded";

export function Loader() {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem(SESSION_KEY) || reduced) {
      return;
    }
    setVisible(true);
    sessionStorage.setItem(SESSION_KEY, "1");
  }, [reduced]);

  useEffect(() => {
    if (!visible || reduced) return;

    const tl = gsap.timeline({
      onComplete: () => setVisible(false),
    });

    tl.fromTo(
      ".loader-letter",
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        stagger: 0.08,
        duration: 0.5,
        ease: "power3.out",
      }
    )
      .to(
        ".loader-bar-fill",
        { width: "100%", duration: 1, ease: "power2.inOut" },
        0.3
      )
      .to(
        ".loader-panel",
        { y: "-100%", duration: 0.7, ease: "power4.inOut" },
        "+=0.2"
      );

    return () => {
      tl.kill();
    };
  }, [visible, reduced]);

  if (!visible) return null;

  const letters = "Worth".split("");

  return (
    <div
      className="loader-panel fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-foreground dark:bg-sop-bg"
      aria-hidden
    >
      <div className="flex gap-1 mb-8">
        {letters.map((letter, i) => (
          <span
            key={i}
            className="loader-letter font-heading text-4xl font-bold text-white dark:text-sop-foreground inline-block"
          >
            {letter}
          </span>
        ))}
      </div>
      <div className="w-48 h-1 rounded-full bg-white/20 overflow-hidden">
        <div className="loader-bar-fill h-full w-0 bg-primary rounded-full" />
      </div>
    </div>
  );
}
