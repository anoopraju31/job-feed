# DESIGN.md

> **Scope:** Project-wide design system. Applies to every phase.
> **Theme:** `premium-emerald`
> **Styling:** Tailwind CSS v4. No CSS Modules.
> **Approach:** Mobile-first. Unprefixed classes target small screens; `sm:`, `md:`, `lg:` layer on larger screens.
> **Updating this doc:** When a phase adds a component or token, add it here in the same commit and note the change in the Changelog at the bottom.

---

## 1. Principles

1. **Calm and premium.** Warm off-white surfaces, deep emerald accents, serif headlines. Avoid loud colors, heavy shadows and dense borders.
2. **Content first.** The job title and salary are the most important things on a card. Everything else stays quieter.
3. **Mobile first, thumb friendly.** Primary actions are reachable with one hand, and every touch target is at least 44 × 44 px.
4. **Accessible by default.** WCAG 2.2 AA contrast, visible focus, full keyboard support, and support for reduced motion.
5. **Tokens only.** Components never use raw hex, px font sizes or ad-hoc shadows. Everything comes from the Tailwind theme in Section 3. Arbitrary values for color, type size, spacing, radius or shadow (`bg-[#fff]`, `p-[13px]`, `text-[17px]`) are not allowed. The only arbitrary values allowed are the one-off layout limits this doc names: `max-h-[85dvh]` (sheet) and `max-w-[32ch]` (empty-state text).

---

## 2. Fonts

| Role    | Family       | Fallback                       | Weights  | Used for                                         |
| ------- | ------------ | ------------------------------ | -------- | ------------------------------------------------ |
| Display | **Fraunces** | `serif`                        | 400, 500 | Page titles, job titles, empty-state headings    |
| UI      | **Geist**    | `Inter, system-ui, sans-serif` | 400, 500 | Body, buttons, labels, inputs, tags              |
| Numbers | (inherits)   | —                              | —        | `tabular-nums` class for counts, dates and stats |

**Loading:** through `next/font/google` in `src/app/fonts.ts`, not a `<link>` to Google Fonts. Next.js downloads the fonts at build time and serves them from the app itself, so there's no request to Google and no layout shift while they load.

```ts
// src/app/fonts.ts
import { Fraunces, Geist } from "next/font/google";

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
```

```tsx
// src/app/layout.tsx
<html lang="en" className={`${fraunces.variable} ${geist.variable}`} suppressHydrationWarning>
```

`globals.css` turns these into Tailwind classes (Section 3.7):

| Class                             | Stack                                             |
| --------------------------------- | ------------------------------------------------- |
| `font-display`                    | `var(--font-fraunces), serif`                     |
| `font-sans` (default on `<html>`) | `var(--font-geist), Inter, system-ui, sans-serif` |

The `next/font` variable names (`--font-fraunces`, `--font-geist`) must differ from the Tailwind theme names (`--font-display`, `--font-sans`), otherwise the theme variable would refer to itself.

> Both fonts are variable, so `weight` is left out and the full weight range loads. `next/font` rejects `axes` when a `weight` list is given. We still use only 400 and 500.

Rules:

- Display text always uses `font-display tracking-display` (-0.01em).
- Use weight 500 for emphasis instead of bold (700 is not loaded).
- Never use Fraunces below 18px. Fraunces is a display face, so smaller text uses Geist.

---

## 3. Design tokens

### 3.0 How tokens work with Tailwind

Styling is **Tailwind CSS v4**. There is no `tailwind.config.js`; the theme is defined in CSS with `@theme`, in `src/app/globals.css` (full file in Section 3.7).

Tokens are defined in two layers:

1. **Raw values** as CSS variables on `:root` (for example `--ink: #14161F`). Dark-mode and responsive values override these.
2. **Tailwind theme tokens** in `@theme inline` that point at the raw values (for example `--color-ink: var(--ink)`). Tailwind generates utility classes from these.

Because the classes point at variables, **one class works in both light and dark mode**. `bg-card` is white in light mode and `#171A21` in dark mode, so components almost never need `dark:` classes.

**Token → class naming** (Tailwind v4 convention). Component specs in Section 5 refer to tokens by name; this is how a token becomes a class:

| Token              | Classes                                                                      |
| ------------------ | ---------------------------------------------------------------------------- |
| `--color-<name>`   | `bg-<name>`, `text-<name>`, `border-<name>`, `outline-<name>`, `fill-<name>` |
| `--text-<name>`    | `text-<name>` (sets font size and line height together)                      |
| `--font-<name>`    | `font-<name>`                                                                |
| `--radius-<name>`  | `rounded-<name>` (and `rounded-t-<name>`, etc.)                              |
| `--shadow-<name>`  | `shadow-<name>`                                                              |
| `--animate-<name>` | `animate-<name>`                                                             |

Example: `--color-card` → `bg-card`; `--radius-card` → `rounded-card`; `--text-card-title` → `text-card-title`.

### 3.1 Color

| Token                       | Class example            | Light     | Dark      | Use                                      |
| --------------------------- | ------------------------ | --------- | --------- | ---------------------------------------- |
| `--color-ink`               | `text-ink`               | `#14161F` | `#F2F0EB` | Primary text                             |
| `--color-background`        | `bg-background`          | `#FAF8F4` | `#0F1115` | Page background                          |
| `--color-card`              | `bg-card`                | `#FFFFFF` | `#171A21` | Cards, inputs, sheets                    |
| `--color-border`            | `border-border`          | `#E8E4DB` | `#2A2E37` | Card outlines and dividers (decorative)  |
| `--color-border-strong` ✱   | `border-border-strong`   | `#8E8A80` | `#6A6E78` | Input and control outlines (needs 3:1)   |
| `--color-muted`             | `text-muted`             | `#6B6F7B` | `#9A9EA8` | Secondary text, meta, placeholders       |
| `--color-primary`           | `bg-primary`             | `#0E5E4F` | `#3FA58C` | Primary buttons, links, active states    |
| `--color-primary-hover`     | `hover:bg-primary-hover` | `#0B4A3E` | `#52B89E` | Hover and pressed for primary            |
| `--color-on-primary` ✱      | `text-on-primary`        | `#FFFFFF` | `#0F1115` | Text and icons on primary                |
| `--color-primary-tint`      | `bg-primary-tint`        | `#E4EFEA` | `#173029` | Selected chips, active filter background |
| `--color-primary-tint-text` | `text-primary-tint-text` | `#0B4A3E` | `#8FD3BF` | Text on primary tint                     |
| `--color-tag`               | `bg-tag`                 | `#F1EFEA` | `#22252D` | Neutral tag background                   |
| `--color-tag-text`          | `text-tag-text`          | `#4A4E59` | `#C4C7CE` | Neutral tag text                         |
| `--color-gold`              | `text-gold`              | `#B8913A` | `#D4AF5C` | Accents (icons, rules), not text         |
| `--color-gold-tint`         | `bg-gold-tint`           | `#F6EEDB` | `#2E2716` | Highlight badge background               |
| `--color-gold-text`         | `text-gold-text`         | `#6E5214` | `#E8CF8F` | Highlight badge text                     |
| `--color-danger`            | `text-danger`            | `#B42318` | `#F0716A` | Error text and icons                     |
| `--color-danger-tint`       | `bg-danger-tint`         | `#FDECEA` | `#3A1A19` | Hover background for remove (×) controls |
| `--color-focus` ✱           | `outline-focus`          | = primary | = primary | Focus ring                               |

✱ **Derived tokens.** These were not in the original palette. They were added to meet contrast requirements (see Section 3.2).

**Tailwind's default color palette is removed** (`--color-*: initial` in `@theme`), so `bg-red-500`, `text-gray-600` etc. don't exist. Only the colors above can be used. `white`, `black`, `transparent` and `current` are added back for edge cases (`bg-transparent`, `text-current`).

### 3.2 Contrast check

Measured against WCAG 2.2. AA requires 4.5:1 for body text and 3:1 for large text and UI boundaries.

| Pair                              | Light       | Dark            | Result                                                |
| --------------------------------- | ----------- | --------------- | ----------------------------------------------------- |
| ink on background                 | 17.0        | 16.6            | ✅                                                    |
| muted on card                     | 5.0         | 6.5             | ✅                                                    |
| muted on background               | 4.7         | —               | ✅ (just passes, so don't lighten it)                 |
| on-primary on primary             | 7.7 (white) | 6.3 (`#0F1115`) | ✅                                                    |
| **white on dark primary**         | —           | **3.0**         | ❌ This is why `on-primary` is dark in dark mode      |
| primary-tint-text on primary-tint | 8.6         | 8.2             | ✅                                                    |
| tag-text on tag                   | 7.2         | 9.1             | ✅                                                    |
| gold-text on gold-tint            | 6.3         | 9.7             | ✅                                                    |
| danger on card                    | 6.6         | 6.0             | ✅                                                    |
| danger on danger-tint             | 5.7         | 5.4             | ✅                                                    |
| border on card                    | 1.3         | —               | Decorative only, never the only boundary of a control |
| border-strong on card             | 3.4         | 3.4             | ✅ Use for inputs and selects                         |

### 3.3 Typography scale

The theme's sizes are the **desktop** values. Large sizes step down on mobile so a title doesn't wrap onto four lines on a 360px screen. The step-down is built into the token (the raw variable changes at `md`), so `text-page-title` alone is responsive; no `md:` class is needed.

| Token / class     | Mobile (base) | ≥ md (768px) | Font               | Line height |
| ----------------- | ------------- | ------------ | ------------------ | ----------- |
| `text-page-title` | 28px          | **36px**     | `font-display` 500 | 1.2         |
| `text-card-title` | 19px          | **22px**     | `font-display` 500 | 1.3         |
| `text-body`       | 15px          | 15px         | `font-sans` 400    | 1.6         |
| `text-small`      | 13px          | 13px         | `font-sans` 400    | 1.5         |
| `text-label`      | 12px          | 12px         | `font-sans` 500    | 1.4         |
| `text-input`      | 16px          | 15px         | `font-sans` 400    | 1.4         |

> `text-input` is 16px on mobile because iOS Safari zooms the page when an input below 16px is focused.

Tailwind's default size scale (`text-sm`, `text-xl`…) is removed (`--text-*: initial`), so only these sizes exist.

Other typography classes:

- Display text: `font-display tracking-display` (`--tracking-display: -0.01em`).
- Numbers: Tailwind's built-in `tabular-nums`.
- Weights: `font-normal` (400) and `font-medium` (500) only.

### 3.4 Spacing

Tailwind's **default spacing scale** is used as-is. Its base unit is 4px, which matches the theme: `p-6` = 24px (theme card padding) and `gap-4` = 16px (theme gap).

| Class number | 1   | 2   | 3   | 4   | 5   | 6   | 8   | 10  |
| ------------ | --- | --- | --- | --- | --- | --- | --- | --- |
| px           | 4   | 8   | 12  | 16  | 20  | 24  | 32  | 40  |

Stick to these steps. Arbitrary spacing values (`p-[13px]`) are not allowed.

**Responsive spacing patterns** (use these exact combinations):

| Purpose      | Classes                | Mobile | ≥ md | ≥ lg |
| ------------ | ---------------------- | ------ | ---- | ---- |
| Card padding | `p-4 md:p-6`           | 16px   | 24px | 24px |
| Page gutter  | `px-4 md:px-6 lg:px-8` | 16px   | 24px | 32px |
| List gap     | `gap-3 md:gap-4`       | 12px   | 16px | 16px |

### 3.5 Radius, shadow, motion

| Token               | Class             | Value                                | Use                                                        |
| ------------------- | ----------------- | ------------------------------------ | ---------------------------------------------------------- |
| `--radius-button`   | `rounded-button`  | 8px                                  | Buttons, inputs, selects                                   |
| `--radius-tag`      | `rounded-tag`     | 6px                                  | Tags, filter chips                                         |
| `--radius-card`     | `rounded-card`    | 14px                                 | Cards, `rounded-t-card` on the bottom sheet                |
| —                   | `rounded-full`    | 9999px                               | Pills, count badges, avatars (theme "badge" radius)        |
| `--shadow-card`     | `shadow-card`     | `0 1px 2px rgba(20, 22, 31, 0.04)`   | Cards. Set to `none` in dark mode through the raw variable |
| `--shadow-sheet`    | `shadow-sheet`    | `0 -8px 24px rgba(20, 22, 31, 0.12)` | Bottom sheet                                               |
| `--ease-soft`       | `ease-soft`       | `cubic-bezier(0.2, 0.8, 0.2, 1)`     | All transitions                                            |
| —                   | `duration-150`    | 150ms                                | Hover and press                                            |
| —                   | `duration-200`    | 200ms                                | Sheet open (160ms close), fade-in                          |
| `--animate-shimmer` | `animate-shimmer` | 1.4s linear infinite                 | Skeleton shimmer                                           |

**Reduced motion:** every CSS animation and transition uses the `motion-safe:` variant (for example `motion-safe:transition-colors motion-safe:animate-shimmer`), so nothing moves when the user has asked for reduced motion. The bottom sheet animates with Framer Motion inside `MotionConfig reducedMotion="user"`: under reduced motion it doesn't slide, and only the backdrop fades.

### 3.6 Layout and breakpoints

Mobile-first: unprefixed classes are for mobile; `sm:`, `md:`, `lg:` add styles for larger screens.

| Prefix | Min width                                      | Layout                                                     |
| ------ | ---------------------------------------------- | ---------------------------------------------------------- |
| (none) | 0                                              | Single column, full-width cards, filters in a bottom sheet |
| `sm:`  | **480px** (overrides Tailwind's 640px default) | Wider gutters                                              |
| `md:`  | 768px (Tailwind default)                       | Larger type, filters inline in the header                  |
| `lg:`  | 1024px (Tailwind default)                      | Content centered, `max-w-feed` (760px)                     |

`xl:` and `2xl:` are removed. Phase 1 is a single-column feed at every size; a two-column layout (list plus detail) is held for a later phase.

### 3.7 `globals.css`

```css
/* src/app/globals.css */
@import "tailwindcss";

/* Don't generate classes from class names mentioned in the docs. */
@source not "../../docs";

/* ---------- Raw values: light ---------- */
:root {
  --ink: #14161f;
  --background: #faf8f4;
  --card: #ffffff;
  --border: #e8e4db;
  --border-strong: #8e8a80;
  --muted: #6b6f7b;
  --primary: #0e5e4f;
  --primary-hover: #0b4a3e;
  --on-primary: #ffffff;
  --primary-tint: #e4efea;
  --primary-tint-text: #0b4a3e;
  --tag: #f1efea;
  --tag-text: #4a4e59;
  --gold: #b8913a;
  --gold-tint: #f6eedb;
  --gold-text: #6e5214;
  --danger: #b42318;
  --danger-tint: #fdecea;
  --card-shadow: 0 1px 2px rgba(20, 22, 31, 0.04);

  --fs-page-title: 28px;
  --fs-card-title: 19px;
  --fs-input: 16px;

  color-scheme: light;
}

/* ---------- Raw values: dark ---------- */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --ink: #f2f0eb;
    --background: #0f1115;
    --card: #171a21;
    --border: #2a2e37;
    --border-strong: #6a6e78;
    --muted: #9a9ea8;
    --primary: #3fa58c;
    --primary-hover: #52b89e;
    --on-primary: #0f1115;
    --primary-tint: #173029;
    --primary-tint-text: #8fd3bf;
    --tag: #22252d;
    --tag-text: #c4c7ce;
    --gold: #d4af5c;
    --gold-tint: #2e2716;
    --gold-text: #e8cf8f;
    --danger: #f0716a;
    --danger-tint: #3a1a19;
    --card-shadow: none;
    color-scheme: dark;
  }
}
/* [data-theme="dark"] repeats the dark block for a future manual toggle (Section 4) */

/* ---------- Raw values: responsive ---------- */
@media (min-width: 48rem) {
  :root {
    --fs-page-title: 36px;
    --fs-card-title: 22px;
    --fs-input: 15px;
  }
}

/* ---------- Tailwind theme ---------- */
@theme {
  --color-*: initial; /* remove default palette */
  --text-*: initial; /* remove default type scale */
  --breakpoint-sm: 30rem;
  --breakpoint-xl: initial;
  --breakpoint-2xl: initial;

  --color-white: #ffffff;
  --color-black: #000000;

  --tracking-display: -0.01em;
  --radius-button: 8px;
  --radius-tag: 6px;
  --radius-card: 14px;
  --shadow-sheet: 0 -8px 24px rgba(20, 22, 31, 0.12);
  --ease-soft: cubic-bezier(0.2, 0.8, 0.2, 1);
  --container-feed: 760px; /* max-w-feed */

  --text-body: 15px;
  --text-body--line-height: 1.6;
  --text-small: 13px;
  --text-small--line-height: 1.5;
  --text-label: 12px;
  --text-label--line-height: 1.4;

  --animate-shimmer: shimmer 1.4s linear infinite;
  @keyframes shimmer {
    from {
      background-position: -200% 0;
    }
    to {
      background-position: 200% 0;
    }
  }
}

/* Tokens that point at runtime variables must be `inline` so the
   class uses the variable (and therefore follows dark mode). */
@theme inline {
  --font-display: var(--font-fraunces), serif;
  --font-sans: var(--font-geist), Inter, system-ui, sans-serif;

  --color-ink: var(--ink);
  --color-background: var(--background);
  --color-card: var(--card);
  --color-border: var(--border);
  --color-border-strong: var(--border-strong);
  --color-muted: var(--muted);
  --color-primary: var(--primary);
  --color-primary-hover: var(--primary-hover);
  --color-on-primary: var(--on-primary);
  --color-primary-tint: var(--primary-tint);
  --color-primary-tint-text: var(--primary-tint-text);
  --color-tag: var(--tag);
  --color-tag-text: var(--tag-text);
  --color-gold: var(--gold);
  --color-gold-tint: var(--gold-tint);
  --color-gold-text: var(--gold-text);
  --color-danger: var(--danger);
  --color-danger-tint: var(--danger-tint);
  --color-focus: var(--primary);

  --shadow-card: var(--card-shadow);

  --text-page-title: var(--fs-page-title);
  --text-page-title--line-height: 1.2;
  --text-card-title: var(--fs-card-title);
  --text-card-title--line-height: 1.3;
  --text-input: var(--fs-input);
  --text-input--line-height: 1.4;
}

/* ---------- Base ---------- */
@layer base {
  html {
    @apply bg-background font-sans text-body text-ink antialiased;
  }
  :focus-visible {
    @apply outline-2 outline-offset-2 outline-focus;
  }
}
```

> **Exact syntax is checked in the first build step.** Tailwind v4's `@theme` handling of `--*: initial` resets and `inline` tokens is version-sensitive; the setup step verifies every class in Section 3.1–3.6 generates and switches with dark mode.

### 3.8 Scrollbars

Every scrollbar (the page, the filter sheet, the city and role lists) is thin, with a rounded `--color-primary-tint` thumb on a transparent track, set once in `globals.css` (`@layer base`). It follows dark mode through the token. Where hover can be styled (WebKit), the thumb turns `--color-primary`.

- `scrollbar-width: thin` and `scrollbar-color` cover Chrome, Edge and Firefox. Browsers without them (Safari) get `::-webkit-scrollbar` rules inside `@supports not (scrollbar-color: auto)`: a 10px bar whose thumb is inset 2px by a transparent border, so it reads as 6px. Chrome ignores `::-webkit-scrollbar` once `scrollbar-color` is set, so the two don't conflict.
- The thumb is decorative (the bar is not the only way to scroll), so it doesn't need 3:1 contrast.

---

## 4. Theming (light / dark)

- **Default:** follow `prefers-color-scheme`. The dark raw values in `globals.css` apply automatically, so the page is correct on first paint, even during server rendering, with no script needed.
- **Components don't use `dark:`.** Color classes already switch through the variables. `dark:` is allowed only for something that genuinely differs by mode and isn't a color token (rare). Phase 1 should need none.
- **Future manual toggle:** a `data-theme="light" | "dark"` attribute on `<html>`, set by a small inline script in `layout.tsx` before hydration (`<html>` keeps `suppressHydrationWarning`). The CSS already respects `data-theme="light"`; the toggle phase adds the matching `[data-theme="dark"]` block and a `@custom-variant dark` so `dark:` follows the attribute too.
- Shadows are turned off in dark mode (`--card-shadow: none`), and the card border separates surfaces.

---

## 5. Components

Every component spec lists its **anatomy**, **states**, **mobile and desktop behavior** and **accessibility**. Sizes use tokens.

### 5.1 HomePage (layout)

```
┌──────────────────────────────┐
│ JobFeedHeader  (sticky)      │
├──────────────────────────────┤
│ JobListingsWrapper           │
│   ├ JobListings              │
│   │   JobListingCard × n     │
│   │   [sentinel]             │
│   │   LoadMore / EndOfList   │
│   ├ JobListingsLoading       │
│   └ NoJobListings            │
└──────────────────────────────┘
```

- `bg-background`, page gutter `px-4 md:px-6 lg:px-8`, content `mx-auto max-w-feed` (760px).
- Landmarks: `<header>` for JobFeedHeader and `<main>` for the listings.

### 5.2 JobFeedHeader

**Anatomy**

1. Page title (`--text-page-title`), for example "Find your next role".
2. Result count (`text-small text-muted tabular-nums`), for example "1,248 jobs". Hidden while the first page is loading.
3. Controls row: **JobSearch** and the **JobFilter** trigger.

**Behavior**

- `sticky top-0 z-10 bg-background`.
- **Mobile:** once the page scrolls past the title, the title collapses out and only the controls row stays sticky, with a 1px `--color-border` bottom border. This keeps more vertical space for listings.
  - How: the title row is a fixed `h-13`, and the header sticks at `-top-13`, so the title row scrolls out of view while the rest of the header stays pinned. The controls row has `pt-3` on mobile, so once pinned it keeps 12px above the search box. Pure CSS: the header's height in the page never changes, so nothing below it jumps.
  - The border is always there (`border-b`) and only changes color, from `border-transparent` to `border-border`, when the title row has scrolled above the screen (an IntersectionObserver on the title row). No height change.
- **≥ md:** `md:top-0`: the whole header, title included, stays visible. Search and filter controls sit side by side on one row.
- The count uses `data` (the last loaded results). While a new search loads it stays, dimmed (`opacity-50`) like the list.

### 5.3 JobSearch

**Anatomy:** search icon (leading), text input, clear button (trailing, shown only when there's a value).

| Property    | Value                                               |
| ----------- | --------------------------------------------------- |
| Height      | `h-12 md:h-11` (48px / 44px)                        |
| Background  | `bg-card`                                           |
| Border      | `border border-border-strong rounded-button`        |
| Text        | `text-input text-ink` (16px mobile, 15px ≥ md)      |
| Placeholder | "Search title or company", `placeholder:text-muted` |
| Icon        | `size-5 text-muted`                                 |

**States**

- **Focus:** `focus-visible:border-primary` plus the focus ring (Section 6).
- **Typing:** input is debounced (300ms, defined in the phase doc). No spinner in the field. The listing shows its own loading state.
- **Clear:** a 44 × 44 hit area with `aria-label="Clear search"`. Clearing moves focus back to the input.

**Accessibility:** `role="search"` on the wrapping form, a visually hidden `<label>` ("Search jobs"), `type="search"`, `enterkeyhint="search"`.

The browser's own clear button in search inputs is hidden (`[&::-webkit-search-cancel-button]:appearance-none`), so there is only one ×.

### 5.4 JobFilter

**Trigger button plus bottom sheet, at every width**

- **Trigger:** an icon-only secondary button, square and the same height as the search box (`size-12 md:size-11`), with the filter icon. Its accessible name is "Filters" (visually hidden text), or "Filters, N active". When filters are active, a count badge (`rounded-full bg-primary text-on-primary text-label tabular-nums`) sits on its top-right corner.
- **Sheet:** slides up from the bottom, `max-h-[85dvh]`, full width on mobile and centred at `max-w-3xl` (768px) from md, `rounded-t-card shadow-sheet bg-card`, with a drag handle (`h-1 w-9 rounded-full bg-border`, `bg-border-strong` on hover). The backdrop is `bg-black/40` in both themes.
  - Header: "Filters" (`text-body font-medium`) and a close button.
  - Body: the "Fresher only" switch (full width, with the description "0 to 1 year of experience, internships included"), then the filter groups, scrollable.
  - Sticky footer: "Clear all" (text button, red text on hover while enabled (`enabled:hover:text-danger`), clears the draft only and turns "Fresher only" off, disabled when the draft is already the default) and "Show jobs" (primary, fills the rest of the row).
- Filters are applied when "Show jobs" is pressed, not on every tap. This avoids refetching while the user is still choosing. (The label has no count: showing "Show N jobs" would need a request on every tap, which is what this rule avoids.)
- The trigger sits to the right of the search box in the controls row. Desktop uses the same trigger and sheet as mobile (the earlier ≥ md chips and popovers were dropped so both widths share one filter UI).
- **Active filters row:** below the search and Filters row, every applied city, role and experience value is a bubble (in that order) (`h-8 rounded-full bg-primary-tint text-primary-tint-text text-label`) with a × button ("Remove city filter: Pune") that turns a soft red with a red cross on hover (`hover:bg-danger-tint hover:text-danger`). Removing one applies at once and moves focus to the next bubble. The bubbles wrap onto more lines when they don't fit. Hidden when no filter is applied. "Fresher only", when on, is the first bubble.
- **City group:** the group's name and an add box, both sticky at the top of the sheet body while the group's options scroll under them (the visible name is an `aria-hidden` copy inside the sticky header; the real `<legend>` is `sr-only`, since a legend can't be sticky). In order: the add box ("Search or add a city"; narrows the list as you type, Enter or Add adds one or more comma-separated cities), then "Selected" (every chosen city, custom ones included), then "Popular" (the predefined cities not chosen). Checking a popular city moves it to Selected; unchecking returns it to its place in Popular. An unchecked custom city is removed.
- **Role group:** the same component and behaviour as City, after it: "Search or add a role", Selected, then Popular roles (`ROLE_OPTIONS`). A role matches job titles that contain it. Each group's Add button is named for it ("Add city", "Add role").

**Fresher only**

- A switch, off by default, so every post shows (the app always sends `fresher_only=false` then, since the backend's own default is fresher posts only). On shows fresher posts (0 or 1 year, internships included) and adds `?fresher_only=true` to the page URL.
- When on, it counts as one in "N active" and shows as a removable "Fresher only" bubble. "Clear all" and the empty state's reset turn it off.
- `components/ui/Switch`: a `role="switch"` button with `aria-checked`, named by its label (`aria-labelledby`) and described by its description. The whole row is the button, at least 44px tall (`min-h-11`). Track 40×24 (`h-6 w-10 rounded-full`): `bg-primary` on, `bg-border-strong` off; thumb `size-5 rounded-full bg-card shadow-card`, `translate-x-4.5` on, `translate-x-0.5` off, `motion-safe:transition-transform duration-150 ease-soft`. Label `text-label font-medium text-ink`, description `text-small text-muted`.

**Filter controls**

| Control       | Use for                                                  | Spec                                                                                                                                                                           |
| ------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Chip (toggle) | Multi-select options with few values, such as experience | 36px tall (44px hit area), `--radius-tag`, `--text-label`. Off: `--color-tag` / `--color-tag-text`. On: `--color-primary-tint` / `--color-primary-tint-text` plus a check icon |
| Checkbox list | Multi-select options with many values, such as city      | 48px rows, divider `--color-border`. Shows a small search box above the list when there are more than 8 options                                                                |
| Radio list    | Single-select options such as date posted                | 48px rows, divider `--color-border`                                                                                                                                            |

The actual filter fields and their values are defined per phase in the phase doc.

**Accessibility**

- The sheet is a native `<dialog>` opened with `showModal()` (so it is modal, `role="dialog"`) and labelled by its title. It slides up on open (200ms, `ease-soft`) and slides down on close (160ms, accelerating), with Framer Motion; the backdrop (`bg-black/40`, its own element, since `::backdrop` can't animate out) fades with it. `JobFilter` renders it inside `AnimatePresence`, which keeps it mounted until the slide down ends. Esc is handled by the sheet (the `cancel` event is prevented) so it slides down too. While it's open the page behind can't scroll and its scrollbar is hidden: `lockPageScroll` sets `overflow: hidden` on the body and pads the body's right side by the scrollbar's width, so the page doesn't shift when the scrollbar goes and comes back. The dialog itself is `overflow-clip`: dialogs default to `overflow: auto`, so the sliding panel gave it a scrollbar during the animation, and `showModal()` focusing the Close button scrolled the dialog, making the panel jump up instead of slide. `clip` can't be scrolled at all, not even by focus. A click on the backdrop closes it. The drag handle is a button ("Drag down to close", a 48×24px target, `touch-none`): pressing it and dragging down moves the panel with the pointer, and releasing past 100px, or with a quick downward flick, closes the sheet; a shorter drag springs back. Only the handle starts a drag, so the body scrolls as usual. It isn't a tab stop (Close is the keyboard way out, and gets focus on open); keyboard or screen reader activation closes the sheet, a plain tap doesn't. Dragging needs Framer Motion's `domMax` features, loaded lazily with the rest.
- Desktop popovers are disclosures: the chip has `aria-expanded` and `aria-controls`, the panel (`w-72 max-h-96`, `rounded-card border shadow-card`) follows it in tab order and closes on `Esc` (focus back to the chip), an outside click, or focus leaving.
- The sheet Focus is trapped inside it, `Esc` closes it, and focus returns to the trigger when it closes.
- Chips use `aria-pressed`. Groups are a `<fieldset>` with a `<legend>`.
- The trigger's accessible name includes the count, for example "Filters, 2 active".

### 5.5 JobListingCard

The card shows exactly the fields the API returns: `title`, `company`, `city`, `experience`, `posted_on` and `url`.

```
┌───────────────────────────────────────┐
│ [OR]  Orbit Retail                    │
│                                       │
│ Associate Product Manager             │  ← Fraunces
│                                       │
│ [📍 Gurugram]  [Internship]           │
│ ───────────────────────────────────── │
│ Posted 7 days ago        [View job ↗] │  ← tabular-nums
└───────────────────────────────────────┘
```

| Part           | Field        | Spec                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| -------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Container      | —            | `<article>`: `relative bg-card border border-border rounded-card shadow-card p-4 md:p-6`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Avatar         | `company`    | `size-10 rounded-full`. Shows up to 2 initials of the company name (for example "OR") on `bg-primary-tint text-primary-tint-text text-small font-medium`. Decorative (`aria-hidden`)                                                                                                                                                                                                                                                                                                                                                                                                |
| Company        | `company`    | `text-small font-medium text-ink truncate`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Title          | `title`      | `<h2>` (plain text, not a link): `font-display tracking-display text-card-title font-medium text-ink line-clamp-2`                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| City tag       | `city`       | Neutral tag: `inline-flex items-center gap-1 rounded-tag bg-tag px-2 py-1 text-label text-tag-text`, with a `MapPin` icon (`size-3.5`)                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Experience tag | `experience` | Same neutral tag. **Internship** swaps to `bg-primary-tint text-primary-tint-text` so it stands out from full-time levels                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Divider        | —            | `border-t border-border`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Posted date    | `posted_on`  | `text-small text-muted tabular-nums`, in a `<time datetime="2026-11-30">` element. Shown relative to today: "Posted today", "Posted yesterday", "Posted N days ago" up to 30 days, then the date itself ("Posted 30 Nov 2026"). The full date appears in the `title` attribute                                                                                                                                                                                                                                                                                                      |
| View job       | `url`        | A secondary `<Button>` restyled with the primary tint (`bg-primary-tint text-primary-tint-text`, border `primary-tint`, turning `primary-tint-text` on hover), right of the posted date. Hovering the button itself (not the rest of the card) or focusing it with the keyboard slides the arrow 2px toward the top right (`transition-transform duration-200 ease-soft`, none under reduced motion). Text "View job" followed by Lucide `ArrowUpRight` (`size-4`, decorative), which marks it as external. Accessible name "View job: {title} (opens in new tab)" via `aria-label` |

Tags wrap with an 8px gap.

**Interaction**

- The "View job" button opens `url` in a new tab with `window.open(url, "_blank", "noopener,noreferrer")`. Only `http:` and `https:` URLs are opened; any other value counts as missing. (It is a `<button>` by product choice; this gives up middle-click, "Copy link" and the browser's link preview.)
- The button has `after:absolute after:inset-0 after:content-['']`, so its pseudo-element covers the card (which is `relative`) and the whole card can be tapped. Its accessible name starts with the visible "View job" and includes the job title, so a list of buttons isn't a row of identical "View job"s. The button itself uses `focus-visible:outline-none` because the card draws the ring instead (Section 6).
- Entrance: `motion-safe:animate-card-in`, a 250ms fade and 8px rise (`ease-soft`) as the card comes into view. The list is virtualized, so cards mount as they scroll in; no observer is needed. None under reduced motion.
- Hover: `hover:border-primary-tint-text` on the card; hovering anywhere on the card also hovers the button (through its pseudo-element), so the button takes its secondary hover background. `motion-safe:transition-colors duration-150 ease-soft`. Use the `hover:` variant (Tailwind v4 only applies it on devices that support hover). No lift or shadow change.
- Pressed: `motion-safe:active:scale-99`.
- Focus-visible: the focus ring (Section 6) is drawn on the card, not just the title.

**Accessibility**

- Cards are inside a `<ul role="list">` with one `<li>` each. The title is the article's heading.
- The button's `aria-label` is "View job: {title} (opens in new tab)", so screen readers announce which job and that it opens a new tab. It starts with the visible text, so voice control still works. A visually hidden suffix isn't used here: the button is a flex box, and Chrome puts a space between its parts ("View job : …").
- If `url` is missing or not http(s), the card renders without a button or hover state.

### 5.6 SkeletonJobListingCard

- Uses the same container, padding and radius as JobListingCard, so the layout doesn't shift when real cards replace it.
- Placeholder blocks use `--color-tag` with `--radius-tag`:
  - Avatar circle 40px, a 120 × 12 company line, a 75% × 22 title line, two tag pills (80 and 64 wide, as tall as a real tag), a 35% × 13 posted-date line, and a 120px-wide "View job" button block (`h-12 md:h-11 rounded-button`) beside it.
  - Each line block sits in a box one line of the real text tall (`h-lh` with the card's type size), so the skeleton is exactly the height of a card with a one-line title, on every breakpoint.
- **Shimmer:** blocks use `bg-tag` with a moving highlight gradient (`bg-linear-to-r from-tag via-card to-tag bg-size-[200%_100%] motion-safe:animate-shimmer`). The highlight is `card`, so it adapts to dark mode. Under reduced motion the blocks stay static.
- **Count:** 4 skeletons for the initial load, 2 for the next page.
- **Accessibility:** the group is `aria-hidden="true"`. The feed's one live region (Section 6, owned by JobListingsWrapper) announces "Loading jobs"; the skeletons have no status region of their own, so it isn't announced twice.

### 5.7 JobListingsLoading

- **Initial load:** a stack of 4 skeleton cards with the same `gap-3 md:gap-4` as the real list.
- **Next page:** 2 skeleton cards appended below the last real card.
- Results from an earlier search are never replaced by skeletons. When the search or filters change, the old list dims (`opacity-50 motion-safe:transition-opacity`, `aria-busy="true"`) until the new first page arrives.

### 5.8 NoJobListings

**Anatomy:** centered in the list area, with `py-10` vertical padding.

1. Illustration: a simple line icon (magnifier), `size-16 text-muted`.
2. Heading: Fraunces 500, 22px, for example "No jobs match your search".
3. Body: `text-body text-muted max-w-[32ch]`, for example "Try different keywords or remove a filter."
4. Action: a secondary button "Clear search & filters", shown only when a search or filter is active.

**Variants**

| Variant                          | Heading                     | Action                 |
| -------------------------------- | --------------------------- | ---------------------- |
| No results for the current query | "No jobs match your search" | Clear search & filters |
| Feed is empty (no query)         | "No jobs posted yet"        | (none)                 |

Bodies: "Try different keywords or remove a filter." (no results) and "New openings will show up here." (empty feed). Both use the Lucide `SearchX` icon; the first-page error uses `CircleAlert`. The heading uses `text-card-title` (22px from `md`, 19px below), the closest type token.

**Accessibility:** rendered inside the `role="status"` live region so the change is announced.

### 5.9 Infinite scroll states (inside JobListings)

| State                  | UI                                                                                                                    |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Fetching the next page | 2 skeleton cards (see 5.7)                                                                                            |
| Next page failed       | Inline row: "Couldn't load more jobs." in `--color-danger` plus a "Retry" secondary button. Already loaded cards stay |
| End of list            | Centered `--text-small` `--color-muted` text, "You've reached the end · 1,248 jobs", tabular-nums                     |
| Sentinel               | A 1px element observed with `rootMargin: 400px` so the next page starts loading before the user reaches the bottom    |

**First-page error** (nothing loaded yet): uses the NoJobListings layout with heading "Something went wrong", body "We couldn't load jobs. Check your connection and try again.", and a primary "Retry" button.

### 5.10 Buttons

| Variant   | Classes                                                          |
| --------- | ---------------------------------------------------------------- |
| Primary   | `bg-primary text-on-primary hover:bg-primary-hover`              |
| Secondary | `bg-card text-ink border border-border-strong hover:bg-tag`      |
| Text      | `bg-transparent text-primary hover:underline underline-offset-4` |

Variants are defined once in `components/ui/Button` as a `variant → classes` map (Section 8.2) and never repeated in feature components. A link that needs to look like a button takes its classes from `buttonClasses(variant)` in the same file.

- `h-12 md:h-11 px-4 rounded-button text-body font-medium`.
- Disabled: `disabled:opacity-50 disabled:cursor-not-allowed`, and `aria-disabled` stays focusable where a tooltip explains why.
- Pressed: `motion-safe:active:scale-98` (Tailwind v4 accepts any number: `scale-98` = 98%).

---

## 6. Accessibility rules

- **Focus ring:** set globally in `globals.css` on `:focus-visible` (`outline-2 outline-offset-2 outline-focus`). Components don't add their own ring, and never use `outline-none` without a replacement. Cards with a stretched link use `has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-focus` on the `<article>` so the ring surrounds the whole card.
- **Touch targets:** at least 44 × 44px, using padding or a pseudo-element if the visible element is smaller.
- **Contrast:** use only the token pairs in Section 3.2. Any new pair must be checked and added there.
- **Live regions:** one polite `role="status"` region per feed, announcing result counts after a search ("248 jobs found"), loading, empty and error states.
- **Headings:** one `<h1>` (the page title) and an `<h2>` per card.
- **External links:** any link that opens a new tab gets the arrow icon and "(opens in new tab)" in its accessible name (visually hidden text, or `aria-label` on flex links).
- **Reduced motion:** honoured for the sheet, fades and shimmer.
- **Zoom:** layouts must work at 200% zoom and at a 320px viewport with no horizontal scroll.

---

## 7. Icons

- Use one outline icon set throughout: **Lucide** (`lucide-react`), 1.5px stroke.
- Sizes: 16px inline with small text, 20px in controls, 64px in empty states.
- Color inherits `currentColor`.
- Decorative icons get `aria-hidden="true"`. Icon-only buttons need an `aria-label`.

---

## 8. Styling setup

### 8.1 Files

```
src/
├── app/
│   ├── fonts.ts          # next/font setup (Section 2)
│   ├── globals.css       # Tailwind import, tokens, theme, base layer (Section 3.7)
│   ├── layout.tsx        # imports globals.css, applies font variables to <html>
│   └── page.tsx
└── lib/
    └── cn.ts             # class-name helper (Section 8.2)
next.config.ts            # turbopack.rules: "*.css" → @tailwindcss/turbopack
```

- **No CSS Modules and no other `.css` files.** Components are styled with Tailwind classes only. `globals.css` is the single stylesheet and is imported once, in `src/app/layout.tsx`.
- `@apply` is used only inside `globals.css` (base layer). Components don't use `@apply`; repeated class sets become a component or a variant map instead.
- Packages: `tailwindcss`, `@tailwindcss/turbopack` (the Tailwind loader for Turbopack, as recommended by the Next.js 16 docs), `clsx`, `tailwind-merge`, `prettier-plugin-tailwindcss`.

### 8.2 Combining classes

```ts
// src/lib/cn.ts
import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["page-title", "card-title", "body", "small", "label", "input"],
    },
  },
});

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
```

- Every component that accepts a `className` prop merges it with `cn(base, variantClasses, className)`, so a caller's class overrides the default instead of conflicting with it.
- **Why the `extendTailwindMerge` config matters:** without it, `tailwind-merge` doesn't know `text-card-title` is a font size. It would treat it as a color and drop it when combined with `text-ink`, silently losing the title size. The same list must be updated whenever a `--text-*` token is added.
- Variants are plain typed objects, for example:

```ts
const variantClasses = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "bg-card text-ink border border-border-strong hover:bg-tag",
  text: "bg-transparent text-primary hover:underline underline-offset-4",
} as const satisfies Record<ButtonVariant, string>;
```

### 8.3 Class conventions

- **Order:** sorted automatically by `prettier-plugin-tailwindcss`. Don't sort by hand.
- **Mobile first:** write the mobile class unprefixed, then larger screens: `p-4 md:p-6`, never `md:p-6 p-4` or `max-md:` variants.
- **Long class lists:** when a list goes past about 8–10 classes or has conditional parts, split it with `cn()` into readable groups (layout, color, type, state).
- **Dynamic classes:** never build class names from strings (`` `bg-${color}` ``). Tailwind only generates classes it can find written out in full in the source. Use a map of complete class names instead.
- **Other notes:**
  - Avatars are CSS initials, not images, so `next/image` isn't needed in Phase 1. If company logos are added later, they'll use `next/image`, and the logo host goes in `images.remotePatterns` in `next.config`.
  - Cards link to an external `url`, so they use a plain `<a>`, not `next/link`.

---

## Changelog

| Date       | Phase   | Change                                                                                                                                                                                                                                                                                                                                                                                    |
| ---------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-07 | Phase 1 | Initial design system. Added derived tokens `--color-border-strong`, `--color-on-primary` and `--color-focus` for contrast. Added mobile type and spacing step-downs. Specced the Phase 1 components                                                                                                                                                                                      |
| 2026-12-07 | Phase 1 | Matched JobListingCard and its skeleton to the real job fields (`title`, `company`, `city`, `experience`, `posted_on`, `url`). Removed salary, tags, logo and featured badge. Made cards link out to `url` in a new tab. Filter examples now use city and experience                                                                                                                      |
| 2026-12-07 | Phase 1 | Updated for Next.js (App Router): fonts load through `next/font/google`, dark mode works from `prefers-color-scheme` with no script, global CSS is imported in `app/layout.tsx`, external card links use a plain `<a>`                                                                                                                                                                    |
| 2026-12-07 | Phase 1 | Switched styling from CSS Modules to **Tailwind CSS v4**. Tokens now defined with `@theme` in `globals.css`; default palette and type scale removed; `sm` breakpoint set to 480px; spacing uses Tailwind's default 4px scale; added `cn()` helper with `tailwind-merge` config; `--color-bg` renamed `--color-background`; next/font variables renamed `--font-fraunces` / `--font-geist` |
| 2026-12-08 | Phase 1 | P1-S03: renamed the tag font-size token `--text-tag` → `--text-label` (it shared the `text-tag` class with `--color-tag`, so the class set only the color). Dropped `weight` from `fonts.ts` (`next/font` rejects `axes` with a weight list). Tailwind loads through `@tailwindcss/turbopack`, not PostCSS                                                                                |
| 2026-12-09 | Phase 1 | Added custom scrollbars (Section 3.8): thin, primary-tint thumb, transparent track                                                                                                                                                                                                                                                                                                        |
