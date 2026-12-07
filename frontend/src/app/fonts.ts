import { Fraunces, Geist } from "next/font/google";

// Both fonts are variable, so `weight` is left out: next/font loads the full
// weight range and rejects `axes` when a weight list is given.
// We use 400 and 500 only (DESIGN.md Section 2).
export const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["opsz"], // optical size, 9–144
  variable: "--font-fraunces",
  display: "swap",
});

export const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});
