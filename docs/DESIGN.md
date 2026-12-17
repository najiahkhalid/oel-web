# Design Rationale — Reconciling Minimalism and Gamification

## The conflict

The brief asks for one task-list application that satisfies both:

- **Set 1:** minimalist, clean, light, minimal text, few interactive elements, mobile-first, fast.
- **Set 2:** visually rich, dark and vibrant, interactive animations, variety of controls, gamified.

A half-measure (e.g. a dark minimal app, or a light app with a few confetti bursts) would only
partly satisfy each set. Instead we made the **conflict itself the interaction model**.

## Chosen approach: one list, two lenses

**Twofold** keeps a single task model and lets the user switch the *presentation* between two
complete skins:

| | Calm | Quest |
| --- | --- | --- |
| Mood | Paper-like, quiet | Arcade-like, alive |
| Palette | Warm off-white, charcoal accent | Deep indigo, neon magenta/violet/teal |
| Progress | One line: "Today 2/5" + hairline bar | Level, XP, streak, today, XP bar, badges, hint |
| Controls visible | Checkbox, subtle delete, add, filters | + difficulty picker, clickable XP chips, edit/delete buttons, reward feedback |
| Motion | Standard state transitions only | Aurora drift, shimmer XP bar, pulse on completion, confetti |
| Text | Minimal | Playful quest copy ("quests", "perfect day", "loot") |

### Why this works

1. **The core task is never compromised.** Both modes add, complete, edit, delete, filter and
   clear tasks identically; switching modes preserves everything including scroll position and
   filters.
2. **Minimal is the default.** The app opens in Calm mode. Users who want simplicity never have
   to see the game layer; the mode toggle is one small pill in the header.
3. **The game layer is progressive enhancement.** XP, levels, streaks and badges are computed
   from the same completion events in both modes, but Calm stays visually silent. A user can work
   quietly all day and then flip to Quest to see the reward.
4. **Even the switch is a moment.** Changing mode paints the new theme outward in a circle from
   the toggle (View Transitions API). Calm users see a quick, purposeful reveal; Quest users get
   a little spectacle. Browsers without the API fall back to the normal colour transition, and
   users who prefer reduced motion get an instant switch.
5. **The toggle is discoverable and accessible.** It is a real `role="switch"` button with
   `aria-checked`, keyboard operable and labelled. A small tagline and the example tasks invite
   first-time users to try it.

## Visual system

- **Design tokens.** Every colour, shadow and radius is a CSS custom property. `html[data-mode="calm"]`
  and `html[data-mode="quest"]` define the same token names, so one attribute flips the entire
  theme with no duplicated component CSS.
- **Brand mark.** Two overlapping circles: solid charcoal-on-grey in Calm, glowing magenta and
  violet in Quest — a literal picture of the two moods.
- **Typography.** Inter for body text; Space Grotesk for display headings and numbers in Quest
  for an arcade feel. Only two families and system-font fallbacks keep loading fast.
- **Mobile-first layout.** A single centred column (`min(680px, 100%)`) collapses cleanly to
  390 px: compact stats, icon-only add button, wrapped toolbar, full-width task rows.

## Gamification model

| Element | Rule |
| --- | --- |
| XP | Easy +10, Normal +25, Hard +50 per completed task (Calm tasks are Normal) |
| Level | `floor(XP / 100) + 1`, with a progress bar to the next level |
| Perfect day | +40 bonus XP when every task on the list is completed in one day |
| Streak | Increments when a perfect day happens on consecutive calendar days; resets to 0 when a day is missed |
| Badges | First step (1 completion), Momentum ×5, Unstoppable ×10, Boss slayer (3 hard quests), Perfect day, 3-day streak |
| Feedback | Quest only: `+XP` toast, row pulse, confetti from the ticked row; bigger bursts and toasts for perfect day, level up and each new badge, queued so none overwrite each other |

Design safeguards:

- Unchecking a task removes exactly the XP it gave, and a perfect-day bonus is never awarded twice.
- XP is banked when a task is completed, so "Clear done" or deleting a finished task keeps the
  reward. Only "Reset progress" removes it.
- Difficulty can be changed only while a task is open, so it cannot be raised after the fact for
  more XP.
- Confetti is drawn on a single canvas, only in Quest mode, and skipped entirely when the user
  prefers reduced motion.
- Progress can be reset from the footer (with confirmation).

## Accessibility & performance choices

- Semantic landmarks (`header`, `main`, `footer`, `section`), a skip link, and a live region for
  toasts and list updates.
- Visible focus styles in both themes; keyboard focus is preserved on a checkbox after the row
  re-renders.
- `prefers-reduced-motion: reduce` disables animations, shimmer and confetti.
- No frameworks, bundlers, or runtime dependencies; `localStorage` reads are wrapped in
  `try/catch` so private-mode or full storage cannot crash the app.
- Calm mode pauses and hides the background animation (`visibility: hidden`), so the minimal
  skin costs no GPU work even though the Quest layer is still in the page.
- An inline script in `<head>` applies a saved Quest preference before first paint, so returning
  Quest users never see a light flash.

## Process: wireframes first

Before building, the layout was sketched as low-fidelity wireframes (see
[`wireframes/wireframes.png`](wireframes/wireframes.png), source in `wireframes/wireframes.html`):
Calm and Quest on desktop, both on a 390 px phone, and the mode-switch flow. The sketches fixed the
key decision early: one shared skeleton (header, progress, composer, filters, list, footer) whose
skin and visible game elements change, rather than two separate screens.

## Testing

An automated Playwright run (Chromium, desktop 1280×860 and mobile 390×844 with touch) checks 38
behaviours, all passing: Calm defaults and hidden game elements, XP per difficulty, untick
reversal, banked XP after clearing, perfect-day bonus and streak, stale-streak reset, level and
badge unlocks, mode persistence, tagline and placeholder swap, migration of old saved data, inline
editing, visible delete on touch screens, no horizontal overflow at 390 px, and zero console errors.
