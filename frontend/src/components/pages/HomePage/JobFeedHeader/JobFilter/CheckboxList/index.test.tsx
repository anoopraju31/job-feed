import { useState } from "react";

import { describe, expect, it, vi } from "vitest";

import { renderUi, screen, within } from "@/test/utils";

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

  describe("custom values (allowCustom)", () => {
    function Harness({ initial = [] }: { initial?: string[] }) {
      const [selected, setSelected] = useState<string[]>(initial);
      return (
        <CheckboxList
          legend="City"
          options={few}
          selected={selected}
          allowCustom
          onToggle={(value) =>
            setSelected((current) =>
              current.includes(value)
                ? current.filter((v) => v !== value)
                : [...current, value],
            )
          }
        />
      );
    }

    const addBox = () => screen.getByRole("textbox", { name: "Add city" });
    const selectedList = () =>
      screen.queryByRole("list", { name: "Selected city" });
    const moreList = () => screen.getByRole("list", { name: "Popular city" });

    it("has no add box unless allowCustom is set", () => {
      renderUi(
        <CheckboxList
          legend="City"
          options={few}
          selected={[]}
          onToggle={vi.fn()}
        />,
      );
      expect(
        screen.queryByRole("textbox", { name: "Add city" }),
      ).not.toBeInTheDocument();
    });

    it("puts the add box first, before any list", () => {
      renderUi(<Harness initial={["Pune"]} />);
      const following = Node.DOCUMENT_POSITION_FOLLOWING;
      expect(
        addBox().compareDocumentPosition(selectedList()!) & following,
      ).toBeTruthy();
      expect(
        addBox().compareDocumentPosition(moreList()) & following,
      ).toBeTruthy();
    });

    it("moves a checked option to the selected list and back when unchecked", async () => {
      const { user } = renderUi(<Harness />);
      expect(selectedList()).not.toBeInTheDocument();

      await user.click(
        within(moreList()).getByRole("checkbox", { name: "Pune" }),
      );
      const selected = selectedList();
      expect(selected).not.toBeNull();
      expect(
        within(selected!).getByRole("checkbox", { name: "Pune" }),
      ).toBeChecked();
      expect(
        within(moreList()).queryByRole("checkbox", { name: "Pune" }),
      ).not.toBeInTheDocument();

      await user.click(
        within(selected!).getByRole("checkbox", { name: "Pune" }),
      );
      expect(selectedList()).not.toBeInTheDocument();
      // Back in its original place among the options.
      expect(
        within(moreList())
          .getAllByRole("checkbox")
          .map((box) => box.closest("label")?.textContent),
      ).toEqual(few);
    });

    it("adds several comma-separated values, reusing existing options", async () => {
      const onToggle = vi.fn();
      const { user } = renderUi(
        <CheckboxList
          legend="City"
          options={few}
          selected={["Mumbai"]}
          onToggle={onToggle}
          allowCustom
        />,
      );
      await user.type(addBox(), "Kochi, pune, mumbai, kochi,{Enter}");
      expect(onToggle.mock.calls).toEqual([["Kochi"], ["Pune"]]);
      expect(addBox()).toHaveValue("");
    });

    it("lists added custom values as selected, and drops them when removed", async () => {
      const { user } = renderUi(<Harness />);
      await user.type(addBox(), "Kochi");
      await user.click(screen.getByRole("button", { name: "Add city" }));

      const selected = selectedList()!;
      await user.click(
        within(selected).getByRole("checkbox", { name: "Kochi" }),
      );
      expect(
        screen.queryByRole("checkbox", { name: "Kochi" }),
      ).not.toBeInTheDocument();
      expect(
        within(moreList())
          .getAllByRole("checkbox")
          .map((box) => box.closest("label")?.textContent),
      ).toEqual(few);
    });

    it("titles the options list Popular", () => {
      renderUi(<Harness />);
      expect(screen.getByText("Popular")).toBeInTheDocument();
    });

    it("narrows the options as you type", async () => {
      const { user } = renderUi(<Harness />);
      await user.type(addBox(), "mum");
      expect(
        within(moreList())
          .getAllByRole("checkbox")
          .map((box) => box.closest("label")?.textContent),
      ).toEqual(["Mumbai"]);
    });
  });
});
