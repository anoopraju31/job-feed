import { memo } from "react";

import { ArrowUpRight, MapPin } from "lucide-react";

import { Tag } from "@/components/ui/Tag";
import { VisuallyHidden } from "@/components/ui/VisuallyHidden";
import { cn } from "@/lib/cn";
import { formatFullDate, formatPostedOn } from "@/lib/formatPostedOn";
import { getInitials } from "@/lib/getInitials";

import type { Job } from "@/types/job";

export interface JobListingCardProps {
  job: Job;
  /**
   * The day "Posted N days ago" counts from. Defaults to now. Pass a fixed
   * date where the card is prerendered, where Next.js rejects `new Date()`.
   */
  today?: Date;
}

/** Experience values that get the primary tone, so they stand out. */
function isInternship(experience: string): boolean {
  return experience.trim().toLowerCase() === "internship";
}

/**
 * One job in the feed (DESIGN.md Section 5.5). The title link's pseudo-element
 * covers the card, so the whole card opens `job.url` in a new tab while the
 * link's accessible name stays the job title. Without a `url` the card renders
 * as plain content, with no link or hover state.
 */
function JobListingCardBase({ job, today }: JobListingCardProps) {
  const { title, company, city, experience, posted_on: postedOn, url } = job;
  const hasLink = url.trim() !== "";
  const postedLabel = formatPostedOn(postedOn, today ?? new Date());

  return (
    <article
      className={cn(
        "relative flex flex-col gap-4 rounded-card border border-border bg-card p-4 shadow-card md:p-6",
        hasLink && [
          "group ease-soft hover:border-border-strong motion-safe:transition-[border-color,transform] motion-safe:duration-150 motion-safe:active:scale-99",
          "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-focus",
        ],
      )}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-tint text-small font-medium text-primary-tint-text"
        >
          {getInitials(company)}
        </span>
        <p className="min-w-0 flex-1 truncate text-small font-medium text-ink">
          {company}
        </p>
        {hasLink && (
          <ArrowUpRight
            aria-hidden="true"
            className="size-4 shrink-0 text-muted ease-soft group-hover:text-primary motion-safe:transition-colors motion-safe:duration-150"
            strokeWidth={1.5}
          />
        )}
      </div>

      <h2 className="line-clamp-2 font-display text-card-title font-medium tracking-display text-ink">
        {hasLink ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {title} <VisuallyHidden>(opens in new tab)</VisuallyHidden>
          </a>
        ) : (
          title
        )}
      </h2>

      <div className="flex flex-wrap gap-2">
        <Tag icon={MapPin}>{city}</Tag>
        <Tag tone={isInternship(experience) ? "primary" : "neutral"}>
          {experience}
        </Tag>
      </div>

      <div className="border-t border-border pt-4">
        <time
          dateTime={postedOn}
          title={formatFullDate(postedOn) ?? undefined}
          className="text-small text-muted tabular-nums"
        >
          {postedLabel ?? postedOn}
        </time>
      </div>
    </article>
  );
}

export const JobListingCard = memo(JobListingCardBase);
JobListingCard.displayName = "JobListingCard";
