import { createRef } from "react";

import { afterEach, describe, expect, it, vi } from "vitest";

import { act, renderUi, screen, within } from "@/test/utils";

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

  describe("virtualization", () => {
    const CARD_HEIGHT = 200;
    const manyJobs = Array.from({ length: 100 }, (_, i) =>
      makeJob(`J${String(i).padStart(3, "0")}`, `Job ${i}`),
    );

    /** jsdom has no layout: give every list item a height (the virtualizer reads offsetHeight). */
    function measureItemsAs(height: number) {
      vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(
        function (this: HTMLElement) {
          return this.tagName === "LI" ? height : 0;
        },
      );
    }

    function scrollWindowTo(y: number) {
      Object.defineProperty(window, "scrollY", {
        value: y,
        configurable: true,
      });
      window.dispatchEvent(new Event("scroll"));
    }

    afterEach(() => {
      vi.restoreAllMocks();
      scrollWindowTo(0);
    });

    const positions = () =>
      screen
        .getAllByRole("listitem")
        .map((li) => Number(li.getAttribute("aria-posinset")));

    it("renders only the cards near the screen", () => {
      measureItemsAs(CARD_HEIGHT);
      renderUi(<JobListings jobs={manyJobs} footer={{ state: "idle" }} />);

      const rendered = screen.getAllByRole("listitem");
      expect(rendered.length).toBeGreaterThan(0);
      expect(rendered.length).toBeLessThan(20);
      expect(positions()[0]).toBe(1);
    });

    it("tells screen readers each card's position in the full list", () => {
      measureItemsAs(CARD_HEIGHT);
      renderUi(<JobListings jobs={manyJobs} footer={{ state: "idle" }} />);

      for (const li of screen.getAllByRole("listitem")) {
        expect(li).toHaveAttribute("aria-setsize", "100");
      }
    });

    it("keeps the list's full height, so the sentinel stays after the last card", () => {
      measureItemsAs(CARD_HEIGHT);
      renderUi(<JobListings jobs={manyJobs} footer={{ state: "idle" }} />);
      const height = parseFloat(screen.getByRole("list").style.height);
      expect(height).toBeGreaterThanOrEqual(100 * CARD_HEIGHT * 0.9);
    });

    it("renders other cards after scrolling", () => {
      measureItemsAs(CARD_HEIGHT);
      renderUi(<JobListings jobs={manyJobs} footer={{ state: "idle" }} />);

      act(() => scrollWindowTo(50 * CARD_HEIGHT));
      expect(positions()).not.toContain(1);
      expect(positions()).toContain(51);
    });

    it("keeps the focused card rendered when it scrolls out of range", () => {
      measureItemsAs(CARD_HEIGHT);
      renderUi(<JobListings jobs={manyJobs} footer={{ state: "idle" }} />);

      const firstButton = screen.getByRole("button", { name: /Job 0 / });
      act(() => firstButton.focus());
      act(() => scrollWindowTo(50 * CARD_HEIGHT));

      expect(positions()).toContain(1);
      expect(positions()).toContain(51);
      expect(firstButton).toHaveFocus();
    });
  });
});
