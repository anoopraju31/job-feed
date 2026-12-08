import { createRef } from "react";

import { describe, expect, it } from "vitest";

import { renderUi, screen, within } from "@/test/utils";

import { JobListings } from ".";

import type { Job } from "@/types/job";

function makeJob(id: string, title: string): Job {
  return {
    id,
    title,
    company: "Orbit Retail",
    city: "Gurugram",
    experience: "0-1 years",
    posted_on: "2026-12-01",
    url: `https://example.com/jobs/${id}`,
  };
}

const jobs = [
  makeJob("J001", "Product Analyst"),
  makeJob("J002", "Business Analyst"),
  makeJob("J003", "Associate Product Manager"),
];

describe("JobListings", () => {
  it("renders one list item per job, in order", () => {
    renderUi(<JobListings jobs={jobs} footer={{ state: "idle" }} />);

    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(
      items.map((item) => within(item).getByRole("heading").textContent),
    ).toEqual([
      "Product Analyst",
      "Business Analyst",
      "Associate Product Manager",
    ]);
  });

  it("attaches the sentinel after the last card", () => {
    const sentinelRef = createRef<HTMLDivElement>();
    renderUi(
      <JobListings
        jobs={jobs}
        sentinelRef={sentinelRef}
        footer={{ state: "idle" }}
      />,
    );

    const list = screen.getByRole("list");
    expect(sentinelRef.current).toBeInstanceOf(HTMLDivElement);
    expect(list.nextElementSibling).toBe(sentinelRef.current);
  });

  it("is not dimmed by default", () => {
    renderUi(<JobListings jobs={jobs} footer={{ state: "idle" }} />);
    const list = screen.getByRole("list");
    expect(list).not.toHaveClass("opacity-50");
    expect(list).not.toHaveAttribute("aria-busy");
  });

  it("dims the list and marks it busy when isDimmed", () => {
    renderUi(<JobListings jobs={jobs} footer={{ state: "idle" }} isDimmed />);
    const list = screen.getByRole("list");
    expect(list).toHaveClass("opacity-50");
    expect(list).toHaveAttribute("aria-busy", "true");
  });

  it("renders the footer below the list", () => {
    renderUi(
      <JobListings jobs={jobs} footer={{ state: "end", totalJobs: 3 }} />,
    );
    expect(
      screen.getByText("You've reached the end · 3 jobs"),
    ).toBeInTheDocument();
  });
});
