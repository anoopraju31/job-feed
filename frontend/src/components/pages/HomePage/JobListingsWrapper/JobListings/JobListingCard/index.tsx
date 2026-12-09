import { memo } from "react";

import { ArrowUpRight, MapPin } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Tag";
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

/** Only web addresses are opened, never `javascript:` or other schemes. */
function toWebUrl(url: string): string | null {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? parsed.href
      : null;
  } catch {
    return null;
  }
}

/**
 * One job in the feed (DESIGN.md Section 5.5). A "View job" button opens
 * `job.url` in a new tab. Its pseudo-element covers the card, so the whole
 * card is clickable. Screen readers hear the job title in the button's name
 * (its `aria-label`). Without a valid http(s) `url` the card has no button or
 * hover state.
 */
function JobListingCardBase({ job, today }: JobListingCardProps) {
  const { title, company, city, experience, posted_on: postedOn, url } = job;
  const jobUrl = toWebUrl(url);
  const hasLink = jobUrl !== null;
  const postedLabel = formatPostedOn(postedOn, today ?? new Date());

  return (
    <article
      className={cn(
        "relative flex flex-col gap-4 rounded-card border border-border bg-card p-4 shadow-card md:p-6",
        // Fades and rises in as it comes into view: the list is virtualized,
        // so a card mounts as it scrolls in.
        "motion-safe:animate-card-in",
        hasLink && [
          "ease-soft hover:border-primary-tint-text motion-safe:transition-[border-color,transform] motion-safe:duration-150 motion-safe:active:scale-99",
          "has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-2 has-[button:focus-visible]:outline-focus",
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
      </div>

      <h2 className="line-clamp-2 font-display text-card-title font-medium tracking-display text-ink">
        {title}
      </h2>

      <div className="flex flex-wrap gap-2">
        <Tag icon={MapPin}>{city}</Tag>
        <Tag tone={isInternship(experience) ? "primary" : "neutral"}>
          {experience}
        </Tag>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
        <time
          dateTime={postedOn}
          title={formatFullDate(postedOn) ?? undefined}
          className="text-small text-muted tabular-nums"
        >
          {postedLabel ?? postedOn}
        </time>
        {jobUrl !== null && (
          <Button
            variant="secondary"
            onClick={() => window.open(jobUrl, "_blank", "noopener,noreferrer")}
            // A label, not hidden text: the button is a flex box, and Chrome
            // puts a space between its parts ("View job : …").
            aria-label={`View job: ${title} (opens in new tab)`}
            // The pseudo-element makes the whole card clickable, with the
            // arrow cursor. It sits above the button's content, so the content
            // is lifted above it (relative z-10) and fills the button (-mx-4
            // px-4 h-full), where the pointer shows.
            className="group/view shrink-0 border-primary-tint bg-primary-tint text-primary-tint-text after:absolute after:inset-0 after:cursor-default after:rounded-card after:content-[''] hover:border-primary-tint-text hover:bg-primary-tint focus-visible:outline-none"
          >
            {/* group/label: the arrow reacts to hovering the button itself,
                not the rest of the card (which also hovers the button). */}
            <span className="group/label relative z-10 -mx-4 flex h-full cursor-pointer items-center gap-2 px-4">
              View job
              <ArrowUpRight
                aria-hidden="true"
                // Slides toward the top right on hover or keyboard focus.
                className="size-4 shrink-0 ease-soft group-hover/label:translate-x-0.5 group-hover/label:-translate-y-0.5 group-focus-visible/view:translate-x-0.5 group-focus-visible/view:-translate-y-0.5 motion-safe:transition-transform motion-safe:duration-200 motion-reduce:translate-none"
                strokeWidth={1.5}
              />
            </span>
          </Button>
        )}
      </div>
    </article>
  );
}

export const JobListingCard = memo(JobListingCardBase);
JobListingCard.displayName = "JobListingCard";
