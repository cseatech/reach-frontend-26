# REACH design system

Reference for building the REACH event site: a standalone tech event under the
DCSE, CEG, Anna University umbrella. Audience: students across colleges. Tone:
warm, confident, tech-native — not a generic festival template.

## 1. Color

| Token              | Hex       | Role                                      |
|---------------------|-----------|--------------------------------------------|
| `--color-base`      | `#2B1B14` | Charred Clay — dark dominant surface       |
| `--color-primary`   | `#D8402C` | Ember Red — CTAs, wordmark, key actions    |
| `--color-secondary` | `#F2A93C` | Marigold — icons, secondary accents        |
| `--color-accent`    | `#F5C84C` | Turmeric Yellow — sparing highlights/badges|
| `--color-support`   | `#8C4A2F` | Rust Copper — borders, dividers, muted text|
| `--color-light`     | `#F7EFE6` | Warm Bone — light surface (never pure white)|

Rules:
- Charred Clay is the dominant surface. Warm colors appear as light against it
  (glows, thin strokes, type) — not as a smooth orange-to-red gradient wash.
  Avoid the generic "sunset gradient hero" look.
- Turmeric Yellow is an accent, used sparingly (live badges, active states) —
  never as a large fill.
- No pure white or pure black anywhere. Use Warm Bone and Charred Clay instead.
- Dark mode is the default and primary mode. A light-mode surface (Warm Bone)
  is only used for specific cards/sections, not the whole page.

## 2. Typography

| Role               | Font                | Weight(s)     |
|----------------------|---------------------|---------------|
| Hero / headings     | Bricolage Grotesque | 600, 700      |
| Body copy           | Hanken Grotesk       | 400, 500      |
| Labels / mono accents| Space Mono          | 400           |

- Load all three from Google Fonts (open source, no licensing concerns).
- Headings: sentence case preferred over Title Case or ALL CAPS, except short
  mono labels/tags (e.g. `LIVE`, `01 — ABOUT`) which may be uppercase for a
  terminal/dispatch feel.
- Two weights max per family in any one view — don't mix 400/500/700 together.
- Mono font is reserved for: section index tags, timestamps, countdown
  numerals, ticker text. Never used for body paragraphs.


## 4. Signature interactions

- **Card ignition hover**: border color transitions Rust Copper → Ember Red,
  paired with a soft radial glow, on hover/focus.

Avoid: generic bento grids, glassmorphism, mesh gradients, 3D blob shapes,
particle.js starfields — these are the "default template" look this project
is explicitly moving away from.

## 5. Mobile responsiveness

Mobile-first. Majority of cross-college traffic (shared links, WhatsApp,
Instagram) will land on mobile — the site must feel intentional there, not
like a shrunk desktop layout.

### Breakpoints
- `480px` — small phones
- `768px` — tablets / large phones landscape
- `1024px` — small laptops
- `1280px+` — desktop

Build base styles for mobile (≤480px) first, then layer up with `min-width`
media queries — never design desktop-first and squeeze down.

### Hero
- Wordmark uses `clamp()` (`--fs-hero`) so it scales fluidly — never fixed px
  that overflows on small screens.
- Stack hero stat + CTA buttons vertically below ~768px; buttons full-width
  with adequate tap target height (min 44px).

### Navigation
- Collapse to a hamburger/drawer menu below `768px`. Drawer background:
  Charred Clay, links in Hanken Grotesk, active state same Ember Red
  underline/dot convention as desktop.
- Keep nav height compact (≤56px) to preserve content space on small screens.

### Cards (events / workshops / team)
- Grid collapses: 3–4 columns desktop → 2 columns tablet (`768px`) → 1 column
  mobile (`<480px`). Never horizontal-scroll a card grid on mobile.
- Card-ignition hover effect has no equivalent on touch devices — on mobile,
  show the "ignited" (Ember Red border + glow) state on `:active`/tap instead
  of relying on hover, so the interaction isn't entirely lost.

### Login/Register page
- Form fields full-width below `768px`, generous padding (`--space-md` min)
  for touch accuracy, input font-size minimum 16px to prevent iOS auto-zoom
  on focus.
- Keep this page's reduced-motion rule (from Section 3) on mobile as well —
  functional clarity matters even more on small screens.

### Typography scaling
- Headings use `clamp()` tied to `--fs-h1`/`--fs-hero` tokens, not fixed
  breakpoint overrides, so text scales smoothly between breakpoints rather
  than jumping.
- Body text never drops below 15px on mobile for readability.

## 6. Components

- Base library: shadcn/ui (Accordion, Tabs, Dialog) — used invisibly for
  structure, restyled with tokens above.
- Animation: Framer Motion for scroll-tied effects (cursor trail, card hovers,
  pulse rings).
- Icons: keep minimal; if needed, a single consistent icon set (e.g. Lucide react), never mixed styles.

## 7. Accessibility & consistency

- Maintain WCAG AA contrast: Warm Bone text on Charred Clay passes; verify
  Marigold/Turmeric Yellow text is only used on dark backgrounds at sufficient
  size/weight, never as small body text on light backgrounds.
- Motion: respect `prefers-reduced-motion` — disable cursor trail, pulse
  animation, and scramble-text effects when set.
- All interactive card hovers need a visible focus-state equivalent for
  keyboard navigation (not hover-only).