"use client";

import Link from "next/link";
import {
  Mail,
  MapPin,
  Phone,
  Clock,
  ExternalLink,
  Instagram,
  Linkedin,
  Twitter,
  Facebook,
  Youtube,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ContactContentInput } from "@/schemas/content/contact.schema";
import { cn } from "@/lib/utils";

const SOCIAL_ICONS = {
  instagram: Instagram,
  linkedin: Linkedin,
  twitter: Twitter,
  behance: ExternalLink,
  facebook: Facebook,
  youtube: Youtube,
} as const;

interface GetInTouchSectionProps {
  data: ContactContentInput["getInTouch"];
  isAr: boolean;
}

export function GetInTouchSection({ data, isAr }: GetInTouchSectionProps) {
  const heading = isAr ? data.headingAR : data.headingEN;
  const address = isAr ? data.addressAR : data.addressEN;
  const workingHours = isAr ? data.workingHoursAR : data.workingHoursEN;
  const mapLabel = isAr ? data.mapLabelAR : data.mapLabelEN;
  const phoneHref = `tel:${data.phone.replace(/\s/g, "")}`;
  const activeSocials = (data.socials ?? []).filter((s) => s.url.trim());

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-heading-m mb-6 dark:text-sop-foreground">
          {heading}
        </h2>
        <ul className="space-y-4">
          <li className="flex items-start gap-3">
            <Mail className="h-5 w-5 text-primary shrink-0 mt-0.5 dark:text-sop-purple" />
            <a
              href={`mailto:${data.email}`}
              className="text-muted hover:text-primary dark:text-sop-foreground dark:hover:text-sop-purple transition-colors"
            >
              {data.email}
            </a>
          </li>
          <li className="flex items-start gap-3">
            <Phone className="h-5 w-5 text-primary shrink-0 mt-0.5 dark:text-sop-purple" />
            <a
              href={phoneHref}
              className="text-muted hover:text-primary dark:text-sop-foreground dark:hover:text-sop-purple transition-colors"
            >
              {data.phone}
            </a>
          </li>
          <li className="flex items-start gap-3">
            <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5 dark:text-sop-purple" />
            <span className="text-muted dark:text-sop-foreground">{address}</span>
          </li>
          <li className="flex items-start gap-3">
            <Clock className="h-5 w-5 text-primary shrink-0 mt-0.5 dark:text-sop-purple" />
            <span className="text-muted dark:text-sop-foreground">{workingHours}</span>
          </li>
        </ul>

        {activeSocials.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {activeSocials.map((social) => {
              const Icon = SOCIAL_ICONS[social.platform] ?? ExternalLink;
              return (
                <a
                  key={`${social.platform}-${social.url}`}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-custom",
                    "text-muted hover:text-primary hover:border-primary transition-colors",
                    "dark:border-sop-border dark:text-sop-muted dark:hover:text-sop-purple dark:hover:border-sop-purple"
                  )}
                  aria-label={social.platform}
                >
                  <Icon className="h-4 w-4" />
                </a>
              );
            })}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <div className="rounded-xl overflow-hidden border border-border-custom aspect-video bg-surface dark:border-sop-border dark:opacity-80 dark:brightness-75 dark:contrast-125">
          <iframe
            title={heading}
            src={data.mapEmbedUrl}
            width="100%"
            height="100%"
            style={{ border: 0, minHeight: 280 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        <Button
          asChild
          variant="outline"
          className="w-full sm:w-auto dark:border-sop-border dark:hover:border-sop-purple"
        >
          <a href={data.mapDirectUrl} target="_blank" rel="noopener noreferrer">
            {mapLabel}
            <ExternalLink className="h-4 w-4 ms-2" />
          </a>
        </Button>
      </div>
    </div>
  );
}
