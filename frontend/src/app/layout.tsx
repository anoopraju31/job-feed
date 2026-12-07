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
