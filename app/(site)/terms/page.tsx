"use client";

import { LegalPage } from "@/components/shared/LegalPage";

const CONTENT = [
  "By accessing and using the Worth Agency website and services, you agree to be bound by these Terms of Service.",
  "All content on this website, including text, graphics, logos, and images, is the property of Worth Agency and protected by intellectual property laws.",
  "Our services are provided subject to separate agreements outlining scope, deliverables, timelines, and payment terms.",
  "We reserve the right to modify these terms at any time. Continued use of our services constitutes acceptance of updated terms.",
  "These terms are governed by the laws of the Arab Republic of Egypt. Any disputes shall be resolved in the courts of Cairo.",
];

export default function TermsPage() {
  return <LegalPage titleKey="legal.termsTitle" content={CONTENT} />;
}
