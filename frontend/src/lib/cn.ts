import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Tell tailwind-merge about the custom font-size tokens. Without this it reads
// `text-card-title` as a color and drops it when combined with `text-ink`.
// Keep this list in step with the --text-* tokens in globals.css.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["page-title", "card-title", "body", "small", "label", "input"],
    },
  },
});

/** Joins class names and lets later classes override conflicting earlier ones. */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
