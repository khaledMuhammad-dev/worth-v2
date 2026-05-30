"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import type { GalleryItem } from "@/schemas/work-project.schema";
import { cn } from "@/lib/utils";

interface MediaGalleryProps {
  items: GalleryItem[];
  className?: string;
}

function getVideoEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtube.com") || parsed.hostname.includes("youtu.be")) {
      const id = parsed.hostname.includes("youtu.be")
        ? parsed.pathname.slice(1)
        : parsed.searchParams.get("v");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes("vimeo.com")) {
      const id = parsed.pathname.split("/").filter(Boolean).pop();
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

export function MediaGallery({ items, className }: MediaGalleryProps) {
  const { i18n } = useTranslation();
  const isAr = i18n.language?.startsWith("ar");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const sorted = [...items].sort((a, b) => a.order - b.order);
  const images = sorted.filter((item) => item.type === "image");

  if (sorted.length === 0) return null;

  const activeImage = lightboxIndex !== null ? images[lightboxIndex] : null;

  return (
    <>
      <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
        {sorted.map((item) => {
          const caption = isAr ? item.captionAR ?? item.captionEN : item.captionEN ?? item.captionAR;
          const imageIndex = item.type === "image" ? images.indexOf(item) : -1;

          if (item.type === "video") {
            const embedUrl = getVideoEmbedUrl(item.url);
            return (
              <div
                key={item.id}
                className="relative aspect-video overflow-hidden rounded-xl border border-border-custom bg-surface dark:border-sop-border dark:bg-sop-surface"
              >
                {embedUrl ? (
                  <iframe
                    src={embedUrl}
                    title={caption ?? "Project video"}
                    className="absolute inset-0 h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={item.url}
                    controls
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}
                {caption && (
                  <p className="absolute bottom-0 inset-x-0 bg-foreground/70 px-3 py-2 text-xs text-white dark:bg-sop-bg/80">
                    {caption}
                  </p>
                )}
              </div>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(imageIndex)}
              className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-border-custom text-start dark:border-sop-border"
            >
              <Image
                src={item.url}
                alt={caption ?? ""}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
              <div className="absolute inset-0 bg-foreground/0 transition-colors group-hover:bg-foreground/20 dark:group-hover:bg-sop-bg/30" />
              {caption && (
                <p className="absolute bottom-0 inset-x-0 translate-y-full bg-foreground/70 px-3 py-2 text-xs text-white transition-transform group-hover:translate-y-0 dark:bg-sop-bg/80">
                  {caption}
                </p>
              )}
            </button>
          );
        })}
      </div>

      <Dialog open={lightboxIndex !== null} onOpenChange={(open) => !open && setLightboxIndex(null)}>
        <DialogContent className="max-w-5xl border-none bg-transparent p-0 shadow-none">
          <DialogTitle className="sr-only">Gallery image</DialogTitle>
          {activeImage && (
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl">
              <Image
                src={activeImage.url}
                alt={
                  (isAr ? activeImage.captionAR ?? activeImage.captionEN : activeImage.captionEN ?? activeImage.captionAR) ?? ""
                }
                fill
                className="object-contain"
                sizes="100vw"
                priority
              />
            </div>
          )}
          {activeImage && (activeImage.captionEN || activeImage.captionAR) && (
            <p className="text-center text-sm text-white/90">
              {isAr ? activeImage.captionAR ?? activeImage.captionEN : activeImage.captionEN ?? activeImage.captionAR}
            </p>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
