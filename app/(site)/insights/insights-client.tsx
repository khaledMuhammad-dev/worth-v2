"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PageHero } from "@/components/shared/PageHero";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCmsField } from "@/hooks/useCmsField";
import type { BlogMeta } from "@/schemas/blog.schema";

function PostCard({
  post,
  featured = false,
}: {
  post: BlogMeta;
  featured?: boolean;
}) {
  const { t, i18n } = useTranslation();
  const title = useCmsField(post.titleEN, post.titleAR);
  const excerpt = useCmsField(post.excerptEN, post.excerptAR);
  const slug = post.slug ?? post.id;
  const date = post.publishedAt
    ? new Intl.DateTimeFormat(i18n.language?.startsWith("ar") ? "ar-EG" : "en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(new Date(post.publishedAt))
    : "";

  if (featured) {
    return (
      <Link
        href={`/insights/${slug}`}
        className="sop-card group block overflow-hidden rounded-2xl border border-border-custom shadow-sm hover:shadow-md transition-shadow dark:border-sop-border dark:shadow-sop-card dark:hover:border-sop-purple/40 dark:hover:shadow-sop-purple"
      >
        <div className="grid md:grid-cols-2">
          {post.coverUrl ? (
            <div className="relative aspect-[16/10] md:aspect-auto md:min-h-[320px]">
              <Image
                src={post.coverUrl}
                alt={title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <Badge className="absolute top-4 left-4">{t("insights.featured")}</Badge>
            </div>
          ) : null}
          <div className="p-8 md:p-12 flex flex-col justify-center">
            {date ? (
              <p className="text-sm text-primary font-semibold mb-2">{date}</p>
            ) : null}
            <h2 className="font-heading text-heading-m text-foreground group-hover:text-primary transition-colors dark:text-sop-foreground dark:group-hover:text-sop-purple">
              {title}
            </h2>
            {excerpt ? (
              <p className="mt-4 text-muted dark:text-sop-muted">{excerpt}</p>
            ) : null}
            <span className="mt-6 text-sm font-semibold text-primary dark:text-sop-purple dark:group-hover:text-primary">
              {t("insights.readArticle")} →
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/insights/${slug}`}>
      <Card className="sop-card overflow-hidden h-full p-0 hover:shadow-md transition-shadow dark:hover:border-sop-purple/40 dark:hover:shadow-sop-purple">
        {post.coverUrl ? (
          <div className="relative aspect-[16/10]">
            <Image src={post.coverUrl} alt={title} fill className="object-cover" />
          </div>
        ) : null}
        <CardContent className="p-6">
          {date ? <p className="text-xs text-muted mb-2">{date}</p> : null}
          <h3 className="font-heading font-semibold text-lg text-foreground dark:text-sop-foreground dark:hover:text-sop-purple">
            {title}
          </h3>
          {excerpt ? (
            <p className="mt-2 text-sm text-muted line-clamp-2">{excerpt}</p>
          ) : null}
        </CardContent>
      </Card>
    </Link>
  );
}

export default function InsightsPageClient({ posts }: { posts: BlogMeta[] }) {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const featured = posts[0];
  const rest = posts.slice(1);

  return (
    <>
      <PageHero
        titleKey="insights.pageTitle"
        subtitleKey="insights.subtitle"
        breadcrumbKey="insights.breadcrumb"
      />

      <section className="section-padding bg-white dark:bg-sop-bg">
        <div className="section-container">
          {posts.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-heading text-heading-m text-foreground dark:text-sop-foreground">
                {t("insights.emptyTitle")}
              </p>
              <p className="mt-2 text-muted dark:text-sop-muted">{t("insights.emptyDescription")}</p>
            </div>
          ) : (
            <>
              {featured ? <PostCard post={featured} featured /> : null}
              {rest.length > 0 ? (
                <div className="grid gap-8 md:grid-cols-3 mt-16">
                  {rest.map((post) => (
                    <PostCard key={post.slug ?? post.id} post={post} />
                  ))}
                </div>
              ) : null}
            </>
          )}
        </div>
      </section>

      <section className="py-16 bg-primary sop-grid dark:animate-sop-shimmer dark:bg-[linear-gradient(90deg,#F97316,#EA6C00,#FF8C00,#F97316)] dark:bg-[length:200%_100%]">
        <div className="section-container text-center">
          <h2 className="font-heading text-heading-m text-white mb-2">
            {t("insights.newsletterTitle")}
          </h2>
          <p className="text-white/80 mb-8">{t("insights.newsletterSubtitle")}</p>
          <form
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("insights.emailPlaceholder")}
              className="flex-1 rounded-lg border-0 px-4 py-3 text-foreground"
              required
            />
            <Button type="submit" variant="secondary" className="bg-white text-primary hover:bg-white/90">
              {t("cta.subscribe")}
            </Button>
          </form>
        </div>
      </section>
    </>
  );
}
