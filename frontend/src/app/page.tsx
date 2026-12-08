import { MapPin } from "lucide-react";

import { JobListingCard } from "@/components/pages/HomePage/JobListingsWrapper/JobListings/JobListingCard";
import { JobListingsLoading } from "@/components/pages/HomePage/JobListingsWrapper/JobListingsLoading";
import { SkeletonJobListingCard } from "@/components/pages/HomePage/JobListingsWrapper/JobListingsLoading/SkeletonJobListingCard";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Tag } from "@/components/ui/Tag";

// Temporary token preview for P1-S03. Replaced by <HomePage/> in P1-S16.
// Class names are written out in full so Tailwind generates them.

const colors = [
  { name: "ink", swatch: "bg-ink" },
  { name: "background", swatch: "bg-background" },
  { name: "card", swatch: "bg-card" },
  { name: "border", swatch: "bg-border" },
  { name: "border-strong", swatch: "bg-border-strong" },
  { name: "muted", swatch: "bg-muted" },
  { name: "primary", swatch: "bg-primary" },
  { name: "primary-hover", swatch: "bg-primary-hover" },
  { name: "on-primary", swatch: "bg-on-primary" },
  { name: "primary-tint", swatch: "bg-primary-tint" },
  { name: "primary-tint-text", swatch: "bg-primary-tint-text" },
  { name: "tag", swatch: "bg-tag" },
  { name: "tag-text", swatch: "bg-tag-text" },
  { name: "gold", swatch: "bg-gold" },
  { name: "gold-tint", swatch: "bg-gold-tint" },
  { name: "gold-text", swatch: "bg-gold-text" },
  { name: "danger", swatch: "bg-danger" },
  { name: "focus", swatch: "bg-focus" },
] as const;

const textSizes = [
  {
    name: "text-page-title",
    className: "font-display tracking-display text-page-title font-medium",
  },
  {
    name: "text-card-title",
    className: "font-display tracking-display text-card-title font-medium",
  },
  { name: "text-body", className: "text-body" },
  { name: "text-small", className: "text-small" },
  { name: "text-label", className: "text-label font-medium" },
  { name: "text-input", className: "text-input" },
] as const;

// A fixed "today" so the page can be prerendered (Next.js rejects `new Date()`).
const previewToday = new Date(2026, 11, 8);

const radii = [
  { name: "rounded-button", className: "rounded-button" },
  { name: "rounded-tag", className: "rounded-tag" },
  { name: "rounded-card", className: "rounded-card" },
  { name: "rounded-full", className: "rounded-full" },
] as const;

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-display text-card-title font-medium tracking-display">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function Home() {
  return (
    <main className="mx-auto flex max-w-feed flex-col gap-10 px-4 py-8 md:px-6 lg:px-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-page-title font-medium tracking-display">
          Job Feed
        </h1>
        <p className="text-muted">
          Design token preview (temporary). Switch the device to dark mode to
          check every token.
        </p>
      </header>

      <Section title="Color">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {colors.map((c) => (
            <li key={c.name} className="flex items-center gap-3">
              <span
                className={`size-10 shrink-0 rounded-tag border border-border-strong ${c.swatch}`}
              />
              <code className="text-small">{c.name}</code>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-button bg-primary px-3 py-2 text-on-primary">
            on-primary
          </span>
          <span className="rounded-tag bg-primary-tint px-2 py-1 text-label font-medium text-primary-tint-text">
            Internship
          </span>
          <span className="rounded-tag bg-tag px-2 py-1 text-label font-medium text-tag-text">
            0-1 years
          </span>
          <span className="rounded-full bg-gold-tint px-2 py-1 text-label font-medium text-gold-text">
            Featured
          </span>
          <span className="text-danger">Something went wrong</span>
        </div>
      </Section>

      <Section title="Typography">
        <ul className="flex flex-col gap-3">
          {textSizes.map((t) => (
            <li key={t.name} className="flex flex-col">
              <code className="text-small text-muted">{t.name}</code>
              <span className={t.className}>Associate Product Manager</span>
            </li>
          ))}
        </ul>
        <p className="text-body tabular-nums">
          tabular-nums: 206 jobs · 111 jobs
        </p>
      </Section>

      <Section title="Radius and shadow">
        <ul className="flex flex-wrap gap-4">
          {radii.map((r) => (
            <li
              key={r.name}
              className={`border border-border bg-card p-4 shadow-card ${r.className}`}
            >
              <code className="text-small">{r.name}</code>
            </li>
          ))}
        </ul>
        <div className="rounded-card border border-border bg-card p-4 shadow-card md:p-6">
          <code className="text-small">shadow-card (none in dark mode)</code>
        </div>
        <div className="rounded-t-card bg-card p-4 shadow-sheet">
          <code className="text-small">shadow-sheet + rounded-t-card</code>
        </div>
      </Section>

      <Section title="Components (P1-S10)">
        <div className="flex flex-wrap gap-3">
          <Button>Show 206 jobs</Button>
          <Button variant="secondary">Filters</Button>
          <Button variant="text">Clear all</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Tag icon={MapPin}>Gurugram</Tag>
          <Tag tone="primary">Internship</Tag>
          <Tag>0-1 years</Tag>
        </div>
        <div className="flex flex-wrap gap-2">
          <Chip pressed>Internship</Chip>
          <Chip pressed={false}>Fresher</Chip>
          <Chip pressed={false}>0-1 years</Chip>
        </div>
      </Section>

      <Section title="Job card (P1-S11)">
        <ul role="list" className="flex flex-col gap-3 md:gap-4">
          <li>
            <JobListingCard
              today={previewToday}
              job={{
                id: "P1",
                title: "Associate Product Manager",
                company: "Orbit Retail",
                city: "Gurugram",
                experience: "Internship",
                posted_on: "2026-12-01",
                url: "https://example.com/jobs/P1",
              }}
            />
          </li>
          <li>
            <JobListingCard
              today={previewToday}
              job={{
                id: "P2",
                title:
                  "Senior Associate, Product Strategy and Operations for Growth, Payments and Merchant Experience (Long Title Check)",
                company:
                  "A Company With An Unusually Long Registered Business Name Pvt Ltd",
                city: "Bengaluru",
                experience: "0-1 years",
                posted_on: "2026-10-30",
                url: "https://example.com/jobs/P2",
              }}
            />
          </li>
          <li>
            <JobListingCard
              today={previewToday}
              job={{
                id: "P3",
                title: "Business Analyst (no link)",
                company: "Acme",
                city: "Remote",
                experience: "Fresher",
                posted_on: "2026-12-07",
                url: "",
              }}
            />
          </li>
        </ul>
      </Section>

      <Section title="Skeletons (P1-S12)">
        <p className="text-small text-muted">
          A real card and a skeleton side by side: they should be the same
          height.
        </p>
        <div className="grid grid-cols-2 items-start gap-3 md:gap-4">
          <JobListingCard
            today={previewToday}
            job={{
              id: "P4",
              title: "Product Analyst",
              company: "Orbit Retail",
              city: "Pune",
              experience: "Internship",
              posted_on: "2026-12-01",
              url: "https://example.com/jobs/P4",
            }}
          />
          <SkeletonJobListingCard />
        </div>
        <JobListingsLoading count={2} />
      </Section>

      <Section title="Focus and motion">
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="rounded-button bg-primary px-4 py-2 text-on-primary ease-soft hover:bg-primary-hover motion-safe:transition-colors motion-safe:duration-150"
          >
            Tab to me
          </button>
          <input
            aria-label="Sample input"
            placeholder="Search jobs"
            className="rounded-button border border-border-strong bg-card px-3 py-2 text-input placeholder:text-muted"
          />
        </div>
        <div
          aria-hidden="true"
          className="h-16 rounded-card bg-linear-to-r from-tag via-card to-tag bg-size-[200%_100%] motion-safe:animate-shimmer"
        />
      </Section>
    </main>
  );
}
