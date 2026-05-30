import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#F97316",
          light: "#FFF4EE",
          dark: "#EA6C00",
        },
        foreground: "#1A1A2E",
        muted: "#6B7280",
        surface: "#F9FAFB",
        "border-custom": "#F0F0F0",
        background: "#ffffff",
        sop: {
          bg: "#1E1E3F",
          surface: "#2D2B55",
          elevated: "#3A3772",
          overlay: "#252347",
          border: "#433E7C",
          hover: "#332E6B",
          foreground: "#F8F8F2",
          muted: "#B2A8D0",
          subtle: "#6B6494",
          highlight: "#FAD000",
          purple: "#C5A3FF",
          violet: "#A599E9",
          cyan: "#80FFEA",
          pink: "#FF7AB2",
          green: "#3AD900",
          "orange-glow": "rgba(249,115,22,0.20)",
          "orange-dim": "#2A1500",
        },
      },
      fontFamily: {
        heading: ["var(--font-heading)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        arabic: ["var(--font-arabic)", "sans-serif"],
      },
      fontSize: {
        "heading-xl": [
          "clamp(36px, 5vw, 64px)",
          { lineHeight: "1.1", fontWeight: "700" },
        ],
        "heading-l": [
          "clamp(28px, 3.5vw, 48px)",
          { lineHeight: "1.15", fontWeight: "700" },
        ],
        "heading-m": [
          "clamp(20px, 2.5vw, 32px)",
          { lineHeight: "1.2", fontWeight: "600" },
        ],
        body: ["clamp(14px, 1.5vw, 16px)", { lineHeight: "1.6" }],
      },
      maxWidth: {
        content: "1200px",
      },
      boxShadow: {
        "sop-card": "0 4px 24px rgba(30,30,63,0.6)",
        "sop-orange": "0 0 24px rgba(249,115,22,0.25)",
        "sop-purple": "0 0 24px rgba(197,163,255,0.15)",
        "sop-glow": "0 0 40px rgba(197,163,255,0.08)",
      },
      keyframes: {
        "sop-shimmer": {
          "0%": { backgroundPosition: "200% center" },
          "100%": { backgroundPosition: "-200% center" },
        },
      },
      animation: {
        "sop-shimmer": "sop-shimmer 4s ease infinite",
      },
    },
  },
  plugins: [],
  safelist: [
    {
      pattern:
        /^(bg|text|border|ring|from|to|via|shadow|drop-shadow)-sop(-[a-z]+)?$/,
    },
    "animate-sop-shimmer",
    "sop-texture",
    "sop-grid",
    "sop-card",
  ],
};
export default config;
