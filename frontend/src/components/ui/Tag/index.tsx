import { cn } from "@/lib/cn";

import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";

export type TagTone = "neutral" | "primary";

const toneClasses = {
  neutral: "bg-tag text-tag-text",
  primary: "bg-primary-tint text-primary-tint-text",
} as const satisfies Record<TagTone, string>;

export interface TagProps extends ComponentProps<"span"> {
  tone?: TagTone;
  /** Optional leading icon. Decorative: the tag's text carries the meaning. */
  icon?: LucideIcon;
}

/** A small, non-interactive label, such as a job's city or experience. */
export function Tag({
  tone = "neutral",
  icon: Icon,
  className,
  children,
  ...props
}: TagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-tag px-2 py-1 text-label font-medium",
        toneClasses[tone],
        className,
      )}
      {...props}
    >
      {Icon && (
        <Icon
          aria-hidden="true"
          className="size-3.5 shrink-0"
          strokeWidth={1.5}
        />
      )}
      {children}
    </span>
  );
}
