import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0 touch-target",
  {
    variants: {
      variant: {
        default: "rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-soft hover:shadow-elevated active:scale-[0.98]",
        destructive: "rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-soft",
        outline: "rounded-full border-2 border-primary/30 bg-transparent text-foreground hover:bg-primary/10 hover:border-primary/50",
        secondary: "rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/80 shadow-card",
        ghost: "rounded-2xl hover:bg-muted/50 hover:text-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        mimi: "rounded-full bg-gradient-to-r from-primary to-pastel-blue text-primary-foreground shadow-soft hover:shadow-glow hover:scale-[1.02] active:scale-[0.98]",
        soft: "rounded-full bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20",
        glass: "rounded-full backdrop-blur-md bg-card/80 border border-border/50 text-foreground hover:bg-card/90",
        pastel: "rounded-full bg-pastel-mint/50 text-foreground hover:bg-pastel-mint/70 border border-pastel-mint/30",
        emoji: "rounded-2xl bg-card border-2 border-border hover:border-primary/50 hover:shadow-soft text-foreground",
      },
      size: {
        default: "h-12 px-6 py-3 text-base",
        sm: "h-10 rounded-full px-4 text-sm",
        lg: "h-14 rounded-full px-8 text-lg",
        xl: "h-16 rounded-full px-10 text-xl",
        icon: "h-12 w-12 rounded-full",
        "icon-lg": "h-14 w-14 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
