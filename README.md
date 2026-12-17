# Twofold — Task List with Two Moods

**CS344 Web Engineering · Lab 14: Open-Ended Lab (Fall 2026)**

A single task-list web application that reconciles two deliberately conflicting briefs:

| Requirement Set 1 — Minimal | Requirement Set 2 — Vibrant & Gamified |
| --- | --- |
| Clean, light, minimal text, few controls | Dark, vibrant palette, rich interactions, many controls |
| Mobile-first, fast loading | Animations, gamification, badges, rewards |

Our answer: **one task list, two skins.** A single toggle flips the whole app between
**Calm** (quiet, light, minimal) and **Quest** (dark, neon, XP, levels, streaks, badges,
confetti). The data is identical in both modes — only the presentation and reward layer change,
so neither preference is compromised and nothing is duplicated.

## Features

- **Two reconciled modes** via an accessible switch (`role="switch"`); the choice is remembered.
- **Calm mode** — warm off-white surface, one accent colour, text-only tasks, quiet transitions,
  and a single "Today 2/5" progress line instead of the full game HUD.
- **Quest mode** — animated aurora background, neon glass cards, XP bar, level, daily streak,
  six badges, a difficulty picker (Easy 10 / Normal 25 / Hard 50 XP), clickable XP chips,
  completion pulse, canvas confetti, level-up and badge-unlock toasts, edit/delete controls.
- **Circular mode reveal** — switching modes paints the new theme outward from the toggle using
  the View Transitions API (falls back to a colour cross-fade in older browsers).
- **Task management** — add, complete, edit (button or double-click), delete, filter
  (All / Active / Done), clear completed, reset progress.
- **Gamification** — 10 / 25 / 50 XP per completed task by difficulty, 100 XP per level,
  perfect-day bonus (+40 XP), daily streak that resets after a missed day, six badges (First step,
  Momentum ×5, Unstoppable ×10, Boss slayer = 3 hard quests, Perfect day, 3-day streak). Earned XP
  is banked, so clearing finished tasks never takes rewards away.
- **Offline & private** — plain HTML/CSS/JS, zero build step, no dependencies to install,
  all data stored in `localStorage`.
- **Responsive** — optimised for mobile down to 320 px and scales cleanly to desktop.
- **Accessible** — semantic landmarks, labelled controls, visible focus rings, skip link,
  live regions for updates, `prefers-reduced-motion` support, WCAG-friendly contrast in both skins.
- **Keyboard friendly** — `Ctrl/Cmd + K` focuses the new-task input, `Enter` adds,
  `Enter`/`Escape` save/cancel inline edits, `Tab` reaches every control.

## Run it

No installation or build is required.

```bash
# Option 1: open index.html directly in a browser
# Option 2: serve it locally
python -m http.server 8765
# then visit http://localhost:8765
```

## Screenshots

| Calm (desktop) | Quest (desktop) |
| --- | --- |
| ![Calm mode](docs/screenshots/calm-desktop.png) | ![Quest mode](docs/screenshots/quest-desktop.png) |

| Calm (mobile) | Quest (mobile) |
| --- | --- |
| <img src="docs/screenshots/calm-mobile.png" width="260" alt="Calm mode on mobile"> | <img src="docs/screenshots/quest-mobile.png" width="260" alt="Quest mode on mobile"> |

Wireframes: [`docs/wireframes/wireframes.png`](docs/wireframes/wireframes.png)

## Project structure

```
oel-web/
├── index.html          # Semantic single-page shell
├── css/
│   └── styles.css      # Shared skeleton + [data-mode="calm"] and [data-mode="quest"] skins
├── js/
│   └── app.js          # State, persistence, rendering, XP/badge engine, confetti
├── docs/
│   ├── DESIGN.md       # Design rationale and how the conflicting requirements were reconciled
│   ├── CONTRIBUTIONS.md# Individual contribution record (for the lab report)
│   ├── wireframes/     # Low-fidelity wireframes (HTML source + PNG export)
│   └── screenshots/    # Calm / Quest, desktop / mobile screenshots
└── README.md
```

## Design rationale (short version)

1. **Same content, two lenses.** The task data model is mode-agnostic. `data-mode` on `<html>`
   swaps a design-token set (CSS custom properties) and reveals or hides the gamified layer, so
   the core workflow never forks into two code paths.
2. **Minimal by default, rewarding on demand.** The app opens in Calm mode; the light theme is
   the lowest-friction way to capture and tick off tasks. Quest mode adds excitement without
   ever becoming mandatory.
3. **Gamification that stays calm.** Progress (level, XP, streak, today's count) is always tracked
   silently so switching to Quest feels rewarding immediately, but Calm hides badges, reward chips,
   animation and extra controls.
4. **Performance as a feature.** No frameworks, no build, ~50 KB of hand-written, unminified code
   plus two font families; the first paint is a single HTML file and one stylesheet. Calm mode
   pauses the hidden background animation so it costs nothing.

See [`docs/DESIGN.md`](docs/DESIGN.md) for the full rationale and [`docs/CONTRIBUTIONS.md`](docs/CONTRIBUTIONS.md)
for who did what.

## Team contributions

This is a three-member group lab. The contribution record lives in
[`docs/CONTRIBUTIONS.md`](docs/CONTRIBUTIONS.md) and must be updated by the team before submission
so each member's work is clearly documented.

## Tech

HTML5 · CSS3 (custom properties, grid/flexbox, `prefers-reduced-motion`, `color-mix`) ·
Vanilla JavaScript (ES2020+, no dependencies) · View Transitions API · Canvas 2D confetti · `localStorage` ·
Google Fonts (Inter, Space Grotesk).
