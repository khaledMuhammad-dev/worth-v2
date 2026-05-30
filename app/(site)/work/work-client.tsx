"use client";

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { PageHero } from "@/components/shared/PageHero";
import { ProjectCard } from "@/components/shared/ProjectCard";
import { TestimonialCard } from "@/components/shared/TestimonialCard";
import { CTABanner } from "@/components/shared/CTABanner";
import { Badge } from "@/components/ui/badge";
import type { WorkProject } from "@/schemas/work-project.schema";
import { cn } from "@/lib/utils";

interface WorkPageClientProps {
  projects: WorkProject[];
}

export default function WorkPageClient({ projects }: WorkPageClientProps) {
  const { t } = useTranslation();
  const [activeTag, setActiveTag] = useState<string>("all");

  const tags = useMemo(
    () => Array.from(new Set(projects.flatMap((p) => p.tags))).sort(),
    [projects]
  );

  const filtered = useMemo(() => {
    if (activeTag === "all") return projects;
    return projects.filter((p) => p.tags.includes(activeTag));
  }, [projects, activeTag]);

  return (
    <>
      <PageHero
        titleKey="work.pageTitle"
        subtitleKey="work.subtitle"
        breadcrumbKey="work.breadcrumb"
      />

      <section className="section-padding bg-white dark:bg-sop-bg">
        <div className="section-container">
          {tags.length > 0 && (
            <div className="mb-8 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveTag("all")}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                  activeTag === "all"
                    ? "bg-primary text-white dark:bg-sop-purple"
                    : "bg-surface text-muted hover:bg-primary/10 dark:bg-sop-surface dark:text-sop-muted dark:hover:bg-sop-hover"
                )}
              >
                {t("work.filterAll")}
              </button>
              {tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveTag(tag)}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-sm font-medium transition-colors capitalize",
                    activeTag === tag
                      ? "bg-primary text-white dark:bg-sop-purple"
                      : "bg-surface text-muted hover:bg-primary/10 dark:bg-sop-surface dark:text-sop-muted dark:hover:bg-sop-hover"
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border-custom px-6 py-16 text-center dark:border-sop-border">
              <p className="font-heading text-lg dark:text-sop-foreground">{t("work.noProjects")}</p>
              <p className="mt-2 text-sm text-muted dark:text-sop-muted">{t("work.noProjectsDesc")}</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((project) => (
                <ProjectCard
                  key={project.slug}
                  slug={project.slug}
                  thumbnailUrl={project.thumbnailUrl}
                  titleEN={project.titleEN}
                  titleAR={project.titleAR}
                  summaryEN={project.summaryEN}
                  summaryAR={project.summaryAR}
                  tags={project.tags}
                  industryEN={project.industryEN}
                  industryAR={project.industryAR}
                />
              ))}
            </div>
          )}

          {activeTag !== "all" && filtered.length > 0 && (
            <div className="mt-6">
              <Badge variant="outline" className="dark:border-sop-border dark:text-sop-muted">
                {t("work.showingTag", { tag: activeTag, count: filtered.length })}
              </Badge>
            </div>
          )}
        </div>
      </section>

      <section className="section-padding bg-surface dark:bg-sop-surface">
        <div className="section-container">
          <div className="grid gap-6 md:grid-cols-3">
            <TestimonialCard id="t1" />
            <TestimonialCard id="t2" />
            <TestimonialCard id="t3" />
          </div>
        </div>
      </section>

      <CTABanner />
    </>
  );
}
