"use client";

import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { gsap } from "gsap";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface TestimonialCardProps {
  id: "t1" | "t2" | "t3";
  index?: number;
}

export function TestimonialCard({ id, index = 0 }: TestimonialCardProps) {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const name = t(`testimonials.${id}.name`);
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2);

  useEffect(() => {
    if (reduced || !cardRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current!.querySelectorAll(".star"),
        { opacity: 0, scale: 0 },
        {
          opacity: 1,
          scale: 1,
          stagger: 0.08,
          duration: 0.3,
          ease: "back.out(2)",
          scrollTrigger: {
            trigger: cardRef.current,
            start: "top 80%",
          },
        }
      );
    }, cardRef);

    return () => ctx.revert();
  }, [reduced]);

  const Wrapper = reduced ? "div" : motion.div;
  const wrapperProps = reduced
    ? { ref: cardRef, className: "testimonial-card h-full" }
    : {
        ref: cardRef,
        className: "testimonial-card h-full",
        initial: {
          opacity: 0,
          y: 50,
          rotate: index % 2 === 0 ? -3 : 3,
        },
        whileInView: {
          opacity: 1,
          y: 0,
          rotate: 0,
        },
        viewport: { once: true, margin: "-80px" },
        transition: {
          delay: index * 0.15,
          duration: 0.6,
          ease: "easeOut" as const,
        },
      };

  const AvatarWrapper = reduced ? "div" : motion.div;
  const avatarProps = reduced
    ? { className: "shrink-0" }
    : {
        initial: { scale: 0 },
        whileInView: { scale: 1 },
        viewport: { once: true },
        transition: {
          type: "spring" as const,
          stiffness: 300,
          damping: 18,
          delay: 0.3 + index * 0.1,
        },
      };

  return (
    <Wrapper {...wrapperProps}>
      <Card className="sop-card h-full dark:hover:border-sop-purple/50 dark:hover:shadow-sop-purple">
        <CardContent className="pt-6">
          <div className="flex gap-1 mb-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className="star h-4 w-4 fill-primary text-primary dark:fill-sop-highlight dark:text-sop-highlight"
              />
            ))}
          </div>
          <blockquote className="text-foreground mb-6 italic dark:text-sop-foreground">
            &ldquo;{t(`testimonials.${id}.quote`)}&rdquo;
          </blockquote>
          <div className="flex items-center gap-3">
            <AvatarWrapper {...avatarProps}>
              <Avatar className="dark:ring-2 dark:ring-sop-purple/40">
                <AvatarImage
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${id}`}
                  alt={name}
                />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
            </AvatarWrapper>
            <div>
              <p className="font-semibold text-foreground dark:text-sop-foreground">
                {name}
              </p>
              <p className="text-sm text-muted dark:text-sop-purple">
                {t(`testimonials.${id}.role`)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </Wrapper>
  );
}
