"use client";

import { LegalPage } from "@/components/shared/LegalPage";

const CONTENT = [
  "Worth Agency ('we', 'our', or 'us') is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website or use our services.",
  "We may collect personal information that you voluntarily provide when filling out contact forms, subscribing to our newsletter, or engaging our services. This may include your name, email address, phone number, and company details.",
  "We use collected information to respond to inquiries, deliver services, send marketing communications (with your consent), and improve our website and offerings.",
  "We do not sell your personal information. We may share data with trusted service providers who assist in operating our business, subject to confidentiality agreements.",
  "You have the right to access, correct, or delete your personal data. Contact us at hello@worth.agency to exercise these rights.",
];

export default function PrivacyPage() {
  return <LegalPage titleKey="legal.privacyTitle" content={CONTENT} />;
}
