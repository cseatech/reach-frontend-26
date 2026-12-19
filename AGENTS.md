# AGENTS.md — REACH website

Instructions for any AI coding agent (or human) working on this codebase.
Read `design-system.md` and `tokens.css` before making UI changes.

## Project context

REACH is a standalone tech event run by the Department of Computer Science
and Engineering (DCSE), CEG, Anna University. The site targets students
across colleges (cross-campus audience) and covers: hero, about, events,
workshops, and registration. Tone: warm, confident, tech-native — explicitly
avoiding generic "college fest" template aesthetics (no stock gradients, no
glassmorphism, no bento grids, no particle starfields).

## Source of truth

- **Design tokens**: `tokens.css` — all colors, fonts, spacing, radius, motion
  values. Never hardcode a hex color, font-family, or spacing value directly
  in a component; always reference the CSS variable.
- **Design rationale**: `design-system.md` — explains why each choice was
  made and what to avoid. Consult before introducing new UI patterns.

## Rules for agents

1. **Never introduce colors outside the token set** defined in `tokens.css`.
   If a new semantic color is needed (e.g. a warning state), derive it from
   the existing warm palette and add it as a new token — don't invent an
   out-of-palette hex value inline.
2. **Never substitute fonts.** Use `var(--font-display)`, `var(--font-body)`,
   `var(--font-mono)` only. Do not add Inter, Poppins, Roboto, or other
   defaults as fallbacks beyond the generic `sans-serif`/`monospace` keyword.
3. **No gradients, glassmorphism, drop shadows beyond `--shadow-soft` /
   `--shadow-ember`, or neon glow effects** unless explicitly instructed.
   Flat, warm, high-contrast surfaces are the standard.
4. **Dark mode (Charred Clay base) is the primary and default experience.**
   Any new section should be designed dark-first; light surfaces
   (`--color-light`) are the exception, used for specific cards only.
5. **No rounded cards or buttons** Always have sharp corners in buttons and cards.
6. **No decorative effects.** Don't add  decorative effects (confetti, extra
   particle systems, autoplaying video backgrounds) without explicit request.
7. **Accessibility is non-negotiable**: maintain AA contrast, respect
   `prefers-reduced-motion`, ensure all hover-only interactions have a
   keyboard-focus equivalent.
8. **Components**: build on shadcn/ui primitives + Framer Motion for motion.
   Don't add a second competing UI kit (e.g. MUI, Chakra) without explicit
   instruction — keep the dependency surface small.
9. **When in doubt about a visual decision**, default to what's documented in
   `design-system.md` over inventing a new pattern. If the task requires
   deviating from it, state the deviation explicitly in the PR/commit
   description.
10. **File changes**: keep token values centralized in `tokens.css`. If a
    component needs a one-off value not in the token set, flag it rather than
    hardcoding — it likely means a new token should be added.
11. **This is a multi-page site**, not a single-page scroller:
    `/` (hero + about + dev team), `/events`, `/workshops`,
    `/login` or `/register`. Don't collapse everything into one scrolling
    page, and don't duplicate the card component per page — build one shared
    card component (with variants for event/workshop/team) so hover/border
    treatment stays consistent across `/events`, `/workshops`, and the home
    page's dev-team section.
12. **The login/register page is functional, not decorative.** Reduce motion
    (no cursor trail, no pulse animation) on this page specifically, and use
    Warm Bone input fields (not dark-on-dark) so the form remains legible and
    trustworthy. Don't apply the full "signature interaction" treatment here.
13. **Mobile-first, always.** Write base styles for small screens first and
    use `min-width` media queries to scale up — never the reverse. Reference
    breakpoints documented in `tokens.css` (480 / 768 / 1024 / 1280px).
14. **Hover-only interactions need a touch equivalent.** Any effect that
    relies on `:hover` (card ignition, cursor trail) must either degrade
    gracefully on touch devices (use `:active` state, or detect
    `(hover: hover) and (pointer: fine)`) or be disabled outright on touch —
    never leave a touch user with no feedback at all.
15. **No horizontal scroll** on any page/breakpoint except the intentional
    cross-campus ticker. If a change introduces unintended horizontal
    overflow on mobile, that's a bug, not an acceptable tradeoff.
16. **Minimum tap target size is 44×44px** on all interactive elements at
    mobile breakpoints (buttons, nav items, card click areas).
17. **Input font-size must be ≥16px on the login/register page** to prevent
    iOS Safari's auto-zoom-on-focus behavior.

## Animation Convention

- **Tailwind CSS utilities for 2-state transitions:** Use Tailwind utilities strictly on GPU-composited properties (`transform`, `opacity` — never `transition-all`) for simple entrance/exit, hover, and focus transitions.
- **Dedicated CSS `@keyframes` for continuous or multi-step loops:** Keep infinite ambient float, marquee/wave, and phase-locked shadow loops in scoped component CSS with off-screen `animation-play-state: paused` and `contain: layout style paint` where appropriate.
- **Native WebGL for 3D geometry and fire shaders:** Use zero-dependency WebGL (`requestAnimationFrame` + GLSL + module-cached heightfield/grain assets) for 3D paper wave meshes and organic burn-through shaders, keeping loops paused until revealed.
- **Reduced motion & compositor discipline:** Respect `prefers-reduced-motion` across JS (`useReducedMotion`), CSS (`@media (prefers-reduced-motion: reduce)`), and Tailwind (`motion-reduce:`), and apply `will-change` only on actively animating elements.
