import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { server } from "./server";

describe("MSW test server", () => {
  it("answers requests that have a handler", async () => {
    server.use(
      http.get("https://api.test/ping", () => HttpResponse.json({ ok: true })),
    );

    const response = await fetch("https://api.test/ping");

    expect(await response.json()).toEqual({ ok: true });
  });
});
