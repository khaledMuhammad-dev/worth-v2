import { cn } from "@/lib/utils";

export function DecorativeDots({ className }: { className?: string }) {
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden>
      <div className="dot absolute top-[8%] right-[12%] h-3 w-3 rounded-full bg-primary opacity-30 dark:bg-sop-purple dark:opacity-15" />
      <div className="dot absolute top-[25%] right-[25%] h-2 w-2 rounded-full bg-primary opacity-20 dark:bg-sop-purple dark:opacity-10" />
      <div className="dot absolute bottom-[30%] left-[8%] h-4 w-4 rounded-full bg-primary opacity-25 dark:bg-sop-purple dark:opacity-15" />
      <div className="dot absolute bottom-[15%] right-[35%] h-2.5 w-2.5 rounded-full bg-primary opacity-35 dark:bg-sop-purple dark:opacity-10" />
      <div className="dot absolute top-[45%] left-[20%] h-2 w-2 rounded-full bg-primary opacity-20 dark:bg-sop-purple dark:opacity-10" />
    </div>
  );
}
