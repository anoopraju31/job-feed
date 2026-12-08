import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export interface FeedMessageProps {
  icon: LucideIcon;
  heading: string;
  body: string;
  /** Optional button below the body. */
  action?: ReactNode;
}

/**
 * The centered layout shared by the empty and first-page error states
 * (DESIGN.md Sections 5.8 and 5.9): icon, heading, body and an optional action.
 */
export function FeedMessage({
  icon: Icon,
  heading,
  body,
  action,
}: FeedMessageProps) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center">
      <Icon
        aria-hidden="true"
        className="size-16 text-muted"
        strokeWidth={1.5}
      />
      <h2 className="font-display text-card-title font-medium tracking-display text-ink">
        {heading}
      </h2>
      <p className="max-w-[32ch] text-body text-muted">{body}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
