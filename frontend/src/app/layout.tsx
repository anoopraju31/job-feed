import { preconnect } from "react-dom";

import { env } from "@/config/env";
import { MockProvider } from "@/mocks/MockProvider";
import { StoreProvider } from "@/store/StoreProvider";

import { fraunces, geist } from "./fonts";

import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Job Feed",
  description: "Browse, search and filter jobs.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // The first jobs request goes to the API origin right after hydration;
  // open the connection while the page loads (Lighthouse, P1-S24). The
  // requests are CORS without credentials, hence "anonymous".
  preconnect(new URL(env.apiBaseUrl).origin, { crossOrigin: "anonymous" });

  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${geist.variable}`}
      // Kept for the future theme toggle script (DESIGN.md Section 4).
      suppressHydrationWarning
    >
      <body>
        <MockProvider>
          <StoreProvider>{children}</StoreProvider>
        </MockProvider>
      </body>
    </html>
  );
}
