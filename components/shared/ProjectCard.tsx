"use client";

import Link from "next/link";
import Image from "next/image";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";

interface LegacyProjectCardProps {
  slug: string;
  image: string;
  service: string;
  industry: string;
  thumbnailUrl?: never;
  titleEN?: never;
  titleAR?: never;
  summaryEN?: never;
  summaryAR?: never;
  tags?: never;
  industryEN?: never;
  industryAR?: never;
}

interface WorkProjectCardProps {
  slug: string;
  thumbnailUrl: string;
  titleEN: string;
  titleAR: string;
  summaryEN?: string;
  summaryAR?: string;
  tags?: string[];
  industryEN?: string;
  industryAR?: string;
  image?: never;
  service?: never;
  industry?: never;
}

export type ProjectCardProps = LegacyProjectCardProps | WorkProjectCardProps;

function isWorkProject(props: ProjectCardProps): props is WorkProjectCardProps {
  return "thumbnailUrl" in props && !!props.thumbnailUrl;
}

export function ProjectCard(props: ProjectCardProps) {
  const { slug } = props;
  const { t, i18n } = useTranslation();
  const isAr = i18n.language?.startsWith("ar");

  if (isWorkProject(props)) {
    const title = isAr ? props.titleAR : props.titleEN;
    const summary = isAr ? props.summaryAR ?? props.summaryEN : props.summaryEN ?? props.summaryAR;
    const industry = isAr ? props.industryAR ?? props.industryEN : props.industryEN ?? props.industryAR;

    return (
      <Link
        href={`/work/${slug}`}
        className="sop-card group relative block overflow-hidden rounded-xl aspect-[4/3] bg-surface dark:border dark:border-sop-border dark:bg-sop-surface dark:hover:border-sop-purple/40 dark:hover:shadow-sop-purple"
      >
        <Image
          src={props.thumbnailUrl}
          alt={title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent opacity-60 group-hover:opacity-90 transition-opacity dark:from-sop-bg/90 dark:via-sop-bg/40" />
        <div className="absolute inset-0 flex flex-col justify-end p-6">
          <div className="flex flex-wrap gap-2 mb-2">
            {(props.tags ?? []).slice(0, 2).map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="text-xs dark:bg-sop-purple/15 dark:text-sop-purple dark:border-sop-purple/25"
              >
                {tag}
              </Badge>
            ))}
            {industry && (
              <Badge
                variant="outline"
                className="text-xs bg-white/90 dark:bg-sop-purple/15 dark:text-sop-purple dark:border-sop-purple/25"
              >
                {industry}
              </Badge>
            )}
          </div>
          <h3 className="font-heading text-lg font-semibold text-white">{title}</h3>
          {summary && (
            <p className="mt-1 line-clamp-2 text-sm text-white/80 opacity-0 transition-opacity group-hover:opacity-100">
              {summary}
            </p>
          )}
          <span className="mt-2 text-sm font-semibold text-primary-light opacity-0 group-hover:opacity-100 transition-opacity dark:text-sop-purple dark:group-hover:opacity-100">
            {t("cta.viewCaseStudy")} →
          </span>
        </div>
      </Link>
    );
  }

  const { image, service, industry } = props;

  return (
    <Link
      href={`/work/${slug}`}
      className="sop-card group relative block overflow-hidden rounded-xl aspect-[4/3] bg-surface dark:border dark:border-sop-border dark:bg-sop-surface dark:hover:border-sop-purple/40 dark:hover:shadow-sop-purple"
    >
      <Image
        src={image}
        alt={t(`projects.${slug}.title`)}
        fill
        className="object-cover transition-transform duration-500 group-hover:scale-105"
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent opacity-60 group-hover:opacity-90 transition-opacity dark:from-sop-bg/90 dark:via-sop-bg/40" />
      <div className="absolute inset-0 flex flex-col justify-end p-6">
        <div className="flex flex-wrap gap-2 mb-2">
          <Badge
            variant="secondary"
            className="text-xs dark:bg-sop-purple/15 dark:text-sop-purple dark:border-sop-purple/25"
          >
            {t(`servicePages.${service}.title`, { defaultValue: service })}
          </Badge>
          <Badge
            variant="outline"
            className="text-xs bg-white/90 dark:bg-sop-purple/15 dark:text-sop-purple dark:border-sop-purple/25"
          >
            {industry}
          </Badge>
        </div>
        <h3 className="font-heading text-lg font-semibold text-white">
          {t(`projects.${slug}.title`)}
        </h3>
        <span className="mt-2 text-sm font-semibold text-primary-light opacity-0 group-hover:opacity-100 transition-opacity dark:text-sop-purple dark:group-hover:opacity-100">
          {t("cta.viewCaseStudy")} →
        </span>
      </div>
    </Link>
  );
}
