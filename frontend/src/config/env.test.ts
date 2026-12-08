import { describe, expect, it } from "vitest";

import { parseEnv } from "./env";

describe("parseEnv", () => {
  it("returns the base URL without a trailing slash", () => {
    expect(parseEnv({ apiBaseUrl: "https://api.example.com/v1/" })).toEqual({
      apiBaseUrl: "https://api.example.com/v1",
    });
  });

  it("accepts a local http URL", () => {
    expect(parseEnv({ apiBaseUrl: " http://localhost:8000 " }).apiBaseUrl).toBe(
      "http://localhost:8000",
    );
  });

  it.each([undefined, "", "   "])(
    "throws when the value is missing (%j)",
    (apiBaseUrl) => {
      expect(() => parseEnv({ apiBaseUrl })).toThrow(
        /NEXT_PUBLIC_API_BASE_URL is not set/,
      );
    },
  );

  it.each(["not a url", "api.example.com", "/api"])(
    "throws when the value is not a URL (%j)",
    (apiBaseUrl) => {
      expect(() => parseEnv({ apiBaseUrl })).toThrow(/not a valid URL/);
    },
  );

  it("throws for a non-http URL", () => {
    expect(() => parseEnv({ apiBaseUrl: "ftp://files.example.com" })).toThrow(
      /must use http or https/,
    );
  });
});
