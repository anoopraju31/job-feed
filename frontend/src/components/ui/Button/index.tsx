import { cn } from "@/lib/cn";

import type { ComponentProps } from "react";

export type ButtonVariant = "primary" | "secondary" | "text";

// The only place button variants are defined (DESIGN.md Section 5.10).
const variantClasses = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "bg-card text-ink border border-border-strong hover:bg-tag",
  text: "bg-transparent text-primary hover:underline underline-offset-4",
} as const satisfies Record<ButtonVariant, string>;

export interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
}

/**
 * Button classes for an element that only looks like a button, such as a
 * link styled as one. Keeps variants in one place.
 */
export function buttonClasses(
  variant: ButtonVariant = "primary",
  className?: string,
): string {
  return cn(
    // layout and type: 48px on mobile, 44px from md
    "inline-flex h-12 items-center justify-center gap-2 rounded-button px-4 text-body font-medium md:h-11",
    // motion
    "ease-soft motion-safe:transition motion-safe:duration-150 motion-safe:active:scale-98",
    // disabled
    "disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100",
    variantClasses[variant],
    className,
  );
}

export function Button({
  variant = "primary",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses(variant, className)}
      {...props}
    />
  );
}
