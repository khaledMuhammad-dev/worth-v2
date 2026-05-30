"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useCmsField } from "@/hooks/useCmsField";
import type { BlogMeta } from "@/schemas/blog.schema";

function RelatedCard({ post }: { post: BlogMeta }) {
  const title = useCmsField(post.titleEN, post.titleAR);
  const slug = post.slug ?? post.id;

  return (
    <Link href={`/insights/${slug}`}>
      <Card className="sop-card overflow-hidden p-0 h-full hover:shadow-md transition-shadow dark:hover:border-sop-purple/40">
        {post.coverUrl ? (
          <div className="relative aspect-video">
            <Image src={post.coverUrl} alt={title} fill className="object-cover" />
          </div>
        ) : null}
        <CardContent className="p-4">
          <h3 className="font-semibold">{title}</h3>
        </CardContent>
      </Card>
    </Link>
  );
}

export default function ArticleDetailClient({
  meta,
  content,
  related,
}: {
  meta: BlogMeta;
  content: string;
  related: BlogMeta[];
}) {
  const { t, i18n } = useTranslation();
  const title = useCmsField(meta.titleEN, meta.titleAR);
  const date = meta.publishedAt
    ? new Intl.DateTimeFormat(i18n.language?.startsWith("ar") ? "ar-EG" : "en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(new Date(meta.publishedAt))
    : "";
  const readMinutes = meta.wordCount ? Math.max(1, Math.ceil(meta.wordCount / 200)) : 5;
  const paragraphs = content.split("\n\n").filter(Boolean);

  return (
    <article>
      <header className="section-padding bg-surface dark:bg-sop-surface dark:border-b dark:border-sop-border">
        <div className="section-container max-w-3xl">
          {meta.tags.length > 0 ? (
            <div className="flex flex-wrap gap-2 mb-4">
              {meta.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          ) : null}
          <h1 className="font-heading text-heading-l text-foreground dark:text-sop-foreground">
            {title}
          </h1>
          <p className="mt-4 text-muted dark:text-sop-subtle">
            {t("insights.by")} {meta.author}
            {date ? ` · ${date}` : ""} · {readMinutes} {t("insights.minRead")}
          </p>
        </div>
      </header>

      {meta.coverUrl ? (
        <div className="relative h-[40vh] min-h-[280px]">
          <Image
            src={meta.coverUrl}
            alt={title}
            fill
            className="object-cover"
            priority
          />
        </div>
      ) : null}

      <div className="section-padding bg-white dark:bg-sop-bg">
        <div className="section-container max-w-3xl">
          <div className="prose prose-lg max-w-none text-muted dark:prose-invert dark:prose-headings:text-sop-foreground dark:prose-p:text-sop-muted dark:prose-a:text-sop-purple dark:hover:prose-a:text-primary dark:prose-strong:text-sop-foreground dark:prose-li:text-sop-muted dark:prose-li:marker:text-primary">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="section-padding bg-surface border-t border-border-custom dark:bg-sop-surface dark:border-sop-border">
          <div className="section-container">
            <h2 className="font-heading text-heading-m mb-8 dark:text-sop-foreground">
              {t("insights.relatedArticles")}
            </h2>
            <div className="grid gap-6 md:grid-cols-3">
              {related.map((post) => (
                <RelatedCard key={post.slug ?? post.id} post={post} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </article>
  );
}
