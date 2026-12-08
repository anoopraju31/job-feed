export interface Env {
  /** Base URL of the jobs backend, without a trailing slash. */
  apiBaseUrl: string;
}

/**
 * Validates raw environment values. Throws so that a bad deploy fails loudly
 * instead of showing an empty feed (ARCHITECTURE.md Section 9.2).
 */
export function parseEnv(raw: { apiBaseUrl: string | undefined }): Env {
  const value = raw.apiBaseUrl?.trim();

  if (!value) {
    throw new Error(
      "NEXT_PUBLIC_API_BASE_URL is not set. Add it to .env.local (see .env.example).",
    );
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`NEXT_PUBLIC_API_BASE_URL is not a valid URL: "${value}".`);
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(
      `NEXT_PUBLIC_API_BASE_URL must use http or https: "${value}".`,
    );
  }

  return { apiBaseUrl: value.replace(/\/+$/, "") };
}

// Next.js inlines NEXT_PUBLIC_ variables at build time only when they are
// read with this exact `process.env.NAME` form.
export const env = parseEnv({
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
});
