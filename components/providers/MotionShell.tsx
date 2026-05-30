"use client";

import { GsapProvider } from "./GsapProvider";
import { Loader } from "@/components/Loader";
import { CustomCursor } from "@/components/CustomCursor";
import { ScrollProgress } from "@/components/ScrollProgress";

export function MotionShell({ children }: { children: React.ReactNode }) {
  return (
    <GsapProvider>
      <Loader />
      <CustomCursor />
      <ScrollProgress />
      {children}
    </GsapProvider>
  );
}
