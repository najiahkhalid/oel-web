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
| Controls visible | Checkbox, subtle delete, add, filters | + XP chips, edit/delete buttons, badges, reward feedback |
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
4. **The toggle is discoverable and accessible.** It is a real `role="switch"` button with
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
| XP | +25 per completed task |
| Level | `floor(XP / 100) + 1`, with a progress bar to the next level |
| Perfect day | +40 bonus XP when every task on the list is completed in one day |
| Streak | Increments when a perfect day happens on consecutive calendar days |
| Badges | First step (1 completion), Momentum ×5, Unstoppable ×10, Perfect day, 3-day streak |

Design safeguards:

- Unchecking a task removes its 25 XP but never double-awards a perfect-day bonus on re-check.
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
