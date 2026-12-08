import { afterEach, describe, expect, it, vi } from "vitest";

import { render, screen } from "@/test/utils";

const start = vi.fn<() => Promise<undefined>>();
vi.mock("@/mocks/workerEntry", () => ({ worker: { start } }));

/** Loads MockProvider fresh (it starts the worker on load) and renders it. */
async function loadAndRender() {
  vi.resetModules();
  const { MockProvider } = await import("./MockProvider");
  const { waitForMocking } = await import("./mockingReady");
  render(
    <MockProvider>
      <p>app</p>
    </MockProvider>,
  );
  return { waitForMocking };
}

/** Whether a promise has settled, without waiting for it. */
async function isSettled(promise: Promise<unknown>) {
  const pending = Symbol("pending");
  return (await Promise.race([promise, Promise.resolve(pending)])) !== pending;
}

afterEach(() => {
  vi.unstubAllEnvs();
  start.mockReset();
});

describe("MockProvider", () => {
  it("renders children and never starts MSW when mocking is off", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const { waitForMocking } = await loadAndRender();

    expect(screen.getByText("app")).toBeInTheDocument();
    expect(start).not.toHaveBeenCalled();
    expect(await isSettled(waitForMocking())).toBe(true);
  });

  it("never starts MSW in production, even with the flag on", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_API_MOCKING", "enabled");
    await loadAndRender();

    expect(screen.getByText("app")).toBeInTheDocument();
    expect(start).not.toHaveBeenCalled();
  });

  it("in development with the flag on, starts MSW once on load and holds requests until it's ready", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_API_MOCKING", "enabled");
    let finishStart: () => void = () => {};
    start.mockReturnValue(
      new Promise((resolve) => (finishStart = () => resolve(undefined))),
    );
    const { waitForMocking } = await loadAndRender();

    // The page renders straight away; only requests wait.
    expect(screen.getByText("app")).toBeInTheDocument();
    await vi.waitFor(() =>
      expect(start).toHaveBeenCalledWith({ onUnhandledFrame: "bypass" }),
    );
    expect(await isSettled(waitForMocking())).toBe(false);

    finishStart();
    await waitForMocking();
    expect(start).toHaveBeenCalledOnce();
  });

  it("lets requests through if the worker fails to start", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_API_MOCKING", "enabled");
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    start.mockRejectedValue(new Error("no service worker"));
    const { waitForMocking } = await loadAndRender();

    await expect(waitForMocking()).resolves.toBeUndefined();
    expect(consoleError).toHaveBeenCalled();
    expect(screen.getByText("app")).toBeInTheDocument();
  });
});
