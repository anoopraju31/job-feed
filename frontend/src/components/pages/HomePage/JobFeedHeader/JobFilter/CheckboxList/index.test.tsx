import { describe, expect, it, vi } from "vitest";

import { renderUi, screen } from "@/test/utils";

import { CheckboxList, SEARCH_THRESHOLD } from ".";

const few = ["Pune", "Mumbai", "Remote"];
const many = Array.from(
  { length: SEARCH_THRESHOLD + 1 },
  (_, i) => `City ${i + 1}`,
);

describe("CheckboxList", () => {
  it("renders a labelled group of checkboxes with the selected ones checked", () => {
    renderUi(
      <CheckboxList
        legend="City"
        options={few}
        selected={["Mumbai"]}
        onToggle={vi.fn()}
      />,
    );
    expect(screen.getByRole("group", { name: "City" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Mumbai" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Pune" })).not.toBeChecked();
  });

  it("calls onToggle with the option", async () => {
    const onToggle = vi.fn();
    const { user } = renderUi(
      <CheckboxList
        legend="City"
        options={few}
        selected={[]}
        onToggle={onToggle}
      />,
    );
    await user.click(screen.getByRole("checkbox", { name: "Remote" }));
    expect(onToggle).toHaveBeenCalledWith("Remote");
  });

  it(`has no search box with ${SEARCH_THRESHOLD} or fewer options`, () => {
    renderUi(
      <CheckboxList
        legend="City"
        options={few}
        selected={[]}
        onToggle={vi.fn()}
      />,
    );
    expect(screen.queryByRole("searchbox")).toBeNull();
  });

  it(`narrows the options with a search box above ${SEARCH_THRESHOLD}`, async () => {
    const { user } = renderUi(
      <CheckboxList
        legend="City"
        options={many}
        selected={[]}
        onToggle={vi.fn()}
      />,
    );
    await user.type(
      screen.getByRole("searchbox", { name: "Search city" }),
      "city 9",
    );
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    expect(
      screen.getByRole("checkbox", { name: "City 9" }),
    ).toBeInTheDocument();

    await user.clear(screen.getByRole("searchbox", { name: "Search city" }));
    await user.type(
      screen.getByRole("searchbox", { name: "Search city" }),
      "zzz",
    );
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
    expect(screen.getByText(/No city matches/)).toBeInTheDocument();
  });
});
