"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { ProjectCard } from "@/components/shared/ProjectCard";
import { MediaGallery } from "@/components/work/MediaGallery";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { WorkProject } from "@/schemas/work-project.schema";

interface ProjectDetailPageClientProps {
  project: WorkProject;
  allProjects: WorkProject[];
}

export default function ProjectDetailPageClient({
  project,
  allProjects,
}: ProjectDetailPageClientProps) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language?.startsWith("ar");

  const title = isAr ? project.titleAR : project.titleEN;
  const industry = isAr ? project.industryAR : project.industryEN;
  const challenge = isAr ? project.challengeAR : project.challengeEN;
  const solution = isAr ? project.solutionAR : project.solutionEN;
  const results = isAr ? project.resultsAR : project.resultsEN;

  const currentIndex = allProjects.findIndex((p) => p.slug === project.slug);
  const nextProject =
    allProjects.length > 1
      ? allProjects[(currentIndex + 1) % allProjects.length]
      : null;

  const related = allProjects
    .filter(
      (p) =>
        p.slug !== project.slug &&
        p.tags.some((tag) => project.tags.includes(tag))
    )
    .slice(0, 2);

  return (
    <>
      <section className="relative h-[50vh] min-h-[320px]">
        <Image
          src={project.thumbnailUrl}
          alt={title}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-foreground/50" />
        <div className="absolute inset-0 flex items-end">
          <div className="section-container pb-12">
            <div className="mb-4 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="bg-white/20 text-white border-white/30 capitalize"
                >
                  {tag}
                </Badge>
              ))}
            </div>
            <h1 className="font-heading text-heading-l text-white">{title}</h1>
          </div>
        </div>
      </section>

      <section className="py-8 border-b border-border-custom bg-surface dark:bg-sop-surface dark:border-sop-border">
        <div className="section-container">
          <dl className="grid grid-cols-2 md:grid-cols-3 gap-6 text-sm">
            <div>
              <dt className="text-muted dark:text-sop-muted">{t("work.industry")}</dt>
              <dd className="font-semibold mt-1 dark:text-sop-foreground">{industry}</dd>
            </div>
            <div>
              <dt className="text-muted dark:text-sop-muted">{t("work.year")}</dt>
              <dd className="font-semibold mt-1 dark:text-sop-foreground">{project.year}</dd>
            </div>
            <div>
              <dt className="text-muted dark:text-sop-muted">{t("work.servicesUsed")}</dt>
              <dd className="font-semibold mt-1 capitalize dark:text-sop-foreground">
                {project.tags.join(", ")}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section-padding bg-white dark:bg-sop-bg">
        <div className="section-container">
          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <h2 className="font-heading text-heading-m text-primary mb-4">
                {t("work.challenge")}
              </h2>
              <p className="text-muted dark:text-sop-muted whitespace-pre-line">{challenge}</p>
            </div>
            <div>
              <h2 className="font-heading text-heading-m text-primary mb-4">
                {t("work.solution")}
              </h2>
              <p className="text-muted dark:text-sop-muted whitespace-pre-line">{solution}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding bg-surface dark:bg-sop-surface">
        <div className="section-container">
          <h2 className="font-heading text-heading-m mb-8 dark:text-sop-foreground">
            {t("work.results")}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((result, i) => (
              <div
                key={i}
                className="rounded-xl border border-border-custom bg-white p-6 dark:border-sop-border dark:bg-sop-bg"
              >
                <p className="font-medium dark:text-sop-foreground">{result}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {project.gallery.length > 0 && (
        <section className="section-padding bg-white dark:bg-sop-bg">
          <div className="section-container">
            <h2 className="font-heading text-heading-m mb-8 dark:text-sop-foreground">
              {t("work.gallery")}
            </h2>
            <MediaGallery items={project.gallery} />
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="section-padding bg-surface dark:bg-sop-surface">
          <div className="section-container">
            <h2 className="font-heading text-heading-m mb-8 dark:text-sop-foreground">
              {t("work.relatedWork")}
            </h2>
            <div className="grid gap-6 sm:grid-cols-2">
              {related.map((p) => (
                <ProjectCard
                  key={p.slug}
                  slug={p.slug}
                  thumbnailUrl={p.thumbnailUrl}
                  titleEN={p.titleEN}
                  titleAR={p.titleAR}
                  summaryEN={p.summaryEN}
                  summaryAR={p.summaryAR}
                  tags={p.tags}
                  industryEN={p.industryEN}
                  industryAR={p.industryAR}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {nextProject && (
        <section className="py-12 bg-white border-t border-border-custom dark:bg-sop-bg dark:border-sop-border">
          <div className="section-container flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="text-sm text-muted dark:text-sop-muted">{t("work.nextProject")}</p>
              <p className="font-heading font-semibold text-lg dark:text-sop-foreground">
                {isAr ? nextProject.titleAR : nextProject.titleEN}
              </p>
            </div>
            <Button asChild>
              <Link href={`/work/${nextProject.slug}`}>{t("cta.learnMore")}</Link>
            </Button>
          </div>
        </section>
      )}
    </>
  );
}
