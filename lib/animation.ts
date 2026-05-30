import { gsap } from "gsap";

export function getReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function getIsMobile(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(max-width: 767px)").matches;
}

/** Split text into word spans (free alternative to GSAP SplitText). */
export function splitWords(
  element: HTMLElement,
  wordClass = "split-word"
): HTMLElement[] {
  const text = element.textContent ?? "";
  const words = text.split(/\s+/).filter(Boolean);
  element.innerHTML = words
    .map(
      (w) =>
        `<span class="${wordClass}" style="display:inline-block;overflow:hidden"><span style="display:inline-block">${w}</span></span>`
    )
    .join(" ");
  return Array.from(element.querySelectorAll(`.${wordClass} > span`));
}

/** Split heading into character spans. */
export function splitChars(
  element: HTMLElement,
  charClass = "split-char"
): HTMLElement[] {
  const text = element.textContent ?? "";
  element.innerHTML = text
    .split("")
    .map((c) =>
      c === " "
        ? `<span class="${charClass}" style="display:inline-block">&nbsp;</span>`
        : `<span class="${charClass}" style="display:inline-block">${c}</span>`
    )
    .join("");
  return Array.from(element.querySelectorAll(`.${charClass}`));
}

export const fadeUp = (
  el: gsap.TweenTarget,
  delay = 0,
  overrides: gsap.TweenVars = {}
) =>
  gsap.fromTo(
    el,
    { opacity: 0, y: 40 },
    {
      opacity: 1,
      y: 0,
      duration: 0.7,
      delay,
      ease: "power3.out",
      scrollTrigger: {
        trigger: el as Element,
        start: "top 85%",
      },
      ...overrides,
    }
  );

export const staggerFadeUp = (
  parent: string | Element,
  children: string,
  stagger = 0.12
) =>
  gsap.fromTo(
    `${typeof parent === "string" ? parent : ""} ${children}`.trim() ||
      children,
    { opacity: 0, y: 50 },
    {
      opacity: 1,
      y: 0,
      duration: 0.65,
      stagger,
      ease: "power3.out",
      scrollTrigger: {
        trigger: parent,
        start: "top 80%",
      },
    }
  );

/** Animate SVG path draw via stroke-dashoffset (no Club DrawSVG plugin). */
export function animatePathDraw(
  path: SVGPathElement | SVGLineElement,
  duration = 1.4,
  scrollTrigger?: object
) {
  const length =
    "getTotalLength" in path ? path.getTotalLength() : 1000;
  path.style.strokeDasharray = `${length}`;
  path.style.strokeDashoffset = `${length}`;
  return gsap.to(path, {
    strokeDashoffset: 0,
    duration,
    ease: "power2.inOut",
    scrollTrigger: scrollTrigger ?? {
      trigger: path,
      start: "top 75%",
    },
  });
}

export { gsap };
