import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderUi, screen } from "@/test/utils";

import { JobListingCard } from ".";

import type { Job } from "@/types/job";

const job: Job = {
  id: "J051",
  title: "Associate Product Manager",
  company: "Orbit Retail",
  city: "Gurugram",
  experience: "0-1 years",
  posted_on: "2026-12-01",
  url: "https://example.com/jobs/J051",
};

describe("JobListingCard", () => {
  beforeEach(() => {
    // 8 Dec 2026, 10:00 local time. Only Date is faked so user-event still works.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 8, 10));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders every field", () => {
    const { container } = renderUi(<JobListingCard job={job} />);

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: /Associate Product Manager/,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Orbit Retail")).toBeInTheDocument();
    expect(screen.getByText("Gurugram")).toBeInTheDocument();
    expect(screen.getByText("0-1 years")).toBeInTheDocument();

    const avatar = screen.getByText("OR");
    expect(avatar).toHaveAttribute("aria-hidden", "true");

    const time = container.querySelector("time");
    expect(time).toHaveTextContent("Posted 7 days ago");
    expect(time).toHaveAttribute("datetime", "2026-12-01");
    expect(time).toHaveAttribute("title", "1 Dec 2026");
  });

  it("counts days from a passed today", () => {
    const { container } = renderUi(
      <JobListingCard job={job} today={new Date(2026, 11, 2)} />,
    );
    expect(container.querySelector("time")).toHaveTextContent(
      "Posted yesterday",
    );
  });

  it("renders as an article", () => {
    renderUi(<JobListingCard job={job} />);
    expect(screen.getByRole("article")).toBeInTheDocument();
  });

  it("has a View job button that opens the job in a new tab", async () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    const { user } = renderUi(<JobListingCard job={job} />);
    const button = screen.getByRole("button", {
      name: "View job: Associate Product Manager (opens in new tab)",
    });
    expect(button).toHaveTextContent(/^View job/);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();

    await user.click(button);
    expect(open).toHaveBeenCalledWith(job.url, "_blank", "noopener,noreferrer");
    open.mockRestore();
  });

  it("has no View job button for a url that isn't http(s)", () => {
    renderUi(<JobListingCard job={{ ...job, url: "javascript:alert(1)" }} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("uses the neutral tone for full-time experience", () => {
    renderUi(<JobListingCard job={job} />);
    expect(screen.getByText("0-1 years")).toHaveClass("bg-tag");
  });

  it("uses the primary tone for Internship", () => {
    renderUi(<JobListingCard job={{ ...job, experience: "Internship" }} />);
    const tag = screen.getByText("Internship");
    expect(tag).toHaveClass("bg-primary-tint", "text-primary-tint-text");
    expect(tag).not.toHaveClass("bg-tag");
  });

  it("renders without a button or hover state when url is missing", () => {
    renderUi(<JobListingCard job={{ ...job, url: "" }} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Associate Product Manager" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("View job")).not.toBeInTheDocument();
    expect(screen.getByRole("article")).not.toHaveClass(
      "hover:border-primary-tint-text",
    );
  });

  it("shows the raw value when posted_on isn't a valid date", () => {
    const { container } = renderUi(
      <JobListingCard job={{ ...job, posted_on: "recently" }} />,
    );
    const time = container.querySelector("time");
    expect(time).toHaveTextContent("recently");
    expect(time).not.toHaveAttribute("title");
  });
});
