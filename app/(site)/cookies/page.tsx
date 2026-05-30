"use client";

import { LegalPage } from "@/components/shared/LegalPage";

const CONTENT = [
  "This Cookie Policy explains how Worth Agency uses cookies and similar technologies on our website.",
  "Cookies are small text files stored on your device when you visit our site. They help us remember your preferences, analyze traffic, and improve your experience.",
  "We use essential cookies required for site functionality, analytics cookies to understand how visitors use our site, and marketing cookies (with consent) to deliver relevant content.",
  "You can control cookies through your browser settings. Disabling certain cookies may affect site functionality.",
  "For questions about our use of cookies, contact us at hello@worth.agency.",
];

export default function CookiesPage() {
  return <LegalPage titleKey="legal.cookiesTitle" content={CONTENT} />;
}
