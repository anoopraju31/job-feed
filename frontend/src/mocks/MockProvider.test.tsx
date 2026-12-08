import { afterEach, describe, expect, it, vi } from "vitest";

import { render, screen, waitFor } from "@/test/utils";

const start = vi.fn<() => Promise<undefined>>();
vi.mock("@/mocks/workerEntry", () => ({ worker: { start } }));

async function renderProvider() {
  vi.resetModules();
  const { MockProvider } = await import("./MockProvider");
  render(
    <MockProvider>
      <p>app</p>
    </MockProvider>,
  );
}

afterEach(() => {
  vi.unstubAllEnvs();
  start.mockReset();
});

describe("MockProvider", () => {
  it("renders children at once and never starts MSW when mocking is off", async () => {
    vi.stubEnv("NODE_ENV", "development");
    await renderProvider();

    expect(screen.getByText("app")).toBeInTheDocument();
    expect(start).not.toHaveBeenCalled();
  });

  it("never starts MSW in production, even with the flag on", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_API_MOCKING", "enabled");
    await renderProvider();

    expect(screen.getByText("app")).toBeInTheDocument();
    expect(start).not.toHaveBeenCalled();
  });

  it("in development with the flag on, starts MSW before rendering children", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_API_MOCKING", "enabled");
    let finishStart: () => void = () => {};
    start.mockReturnValue(
      new Promise((resolve) => (finishStart = () => resolve(undefined))),
    );
    await renderProvider();

    await waitFor(() =>
      expect(start).toHaveBeenCalledWith({ onUnhandledFrame: "bypass" }),
    );
    expect(screen.queryByText("app")).not.toBeInTheDocument();

    finishStart();
    expect(await screen.findByText("app")).toBeInTheDocument();
  });

  it("still renders the app if the worker fails to start", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_API_MOCKING", "enabled");
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    start.mockRejectedValue(new Error("no service worker"));
    await renderProvider();

    expect(await screen.findByText("app")).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalled();
  });
});
