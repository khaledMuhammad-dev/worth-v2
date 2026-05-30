import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-white hover:bg-primary-dark dark:shadow-sop-orange dark:hover:shadow-[0_0_32px_rgba(249,115,22,0.4)]",
        outline:
          "border border-primary text-primary hover:bg-primary-light bg-transparent dark:border-sop-purple dark:text-sop-purple dark:hover:bg-sop-purple/10",
        secondary:
          "bg-surface text-foreground hover:bg-border-custom dark:bg-sop-elevated dark:text-sop-foreground dark:hover:bg-sop-hover",
        ghost:
          "hover:bg-primary-light text-foreground dark:text-sop-foreground dark:hover:bg-sop-hover",
        link: "text-primary underline-offset-4 hover:underline",
        whiteOutline:
          "border border-white text-white hover:bg-white/10 bg-transparent",
      },
      size: {
        default: "h-11 px-6 py-3",
        sm: "h-9 rounded-md px-4",
        lg: "h-12 px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
