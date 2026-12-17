# Testing and quality evidence — Bilal Ahmad

Environment: Windows, Node 24.12.0, npm 11.6.2, Vite 8.4.4, Vitest 5.1.2,
Lighthouse 13.9.0 (mobile form factor), Playwright Chromium.
Date: 17 December 2026.

> The repo did not have a live deployment link yet, so all browser results below were measured
> on the local **production build** (`npm run build` then `npm run preview`, served at
> `http://127.0.0.1:4173/`). Re-run Lighthouse and the phone checks on the live Vercel URL once
> the repo owner connects it and Zeeshan's Play layout is merged. The screenshots currently show
> Bilal's components inside the placeholder `PlayView`.

## Commands

```bash
npm run lint    # oxlint: clean, no warnings
npm test        # 4 files, 60 tests passed (41 new, 19 existing)
npm run build   # production build succeeded
```

New tests: `src/game/gameLogic.test.js` (31 tests) and `src/play/gamification.test.jsx` (10 tests).

Key rules covered:

- Priority 10 / 20 / 30 XP for low / medium / high; unknown priority falls back to medium (20).
- `getLevel`: 0 XP → level 1, 100 XP → level 2, 400 XP → level 5; progress is 0–1.
- Streak: two tasks on one day keep the streak; next day adds 1; a missed day restarts at 1;
  month/year boundaries continue correctly; local calendar date is used (not UTC);
  display shows 0 once the last completion is before yesterday.
- Badges: exactly four (First Task, 10 Tasks, 3-Day Streak, Level 5); each unlocks once and is
  never added twice; existing saved badges are kept.
- `unseenXp` grows only in Calm mode and keeps earlier unseen XP.
- `applyCompletion` returns new objects and never mutates the input stats or badges array.
- Components: StatsPanel level/XP bar/streak, BadgeShelf earned/locked states, QuietXpSummary
  message persistence and clear-once behaviour, Celebration only firing on a fresh completion and
  skipping when reduced motion is enabled.

## Lighthouse — Calm mode, mobile (production preview)

Saved report: [`lighthouse-calm-mobile.json`](lighthouse-calm-mobile.json)

| Category | Score |
| --- | --- |
| Performance | **100** |
| Accessibility | **100** |
| Best Practices | **100** |
| SEO | 91 |

Metrics: FCP 0.8 s, LCP 0.8 s, Speed Index 0.8 s, Total Blocking Time 0 ms, CLS 0,
Time to Interactive 1.1 s.

The only SEO deduction is the missing `robots.txt` served by the preview host
(`robots-txt: robots.txt is not valid`), not a page or performance issue. Adding
`public/robots.txt` is a small owner-side follow-up.

Production build output confirms lazy loading works: Play mode and the gamification
components are emitted in a separate `PlayView-*.js` chunk (20.17 kB, 6.99 kB gzip), so Calm
mode does not download `canvas-confetti` or Play components on first load.

## Browser and phone-width checks (Playwright Chromium)

Seed used for screenshots: 160 XP, 6 completed tasks, 2-day streak (today),
`unseenXp: 40`, badges `['first-task']`.

- Calm → Play flow on dev build: completed 3 medium tasks in Calm → stored `xp: 60`,
  `unseenXp: 60`, badge `first-task`; first Play render showed
  "You earned 60 XP while you were focused", then `unseenXp` was cleared to 0 while the
  message stayed visible. Stats showed Level 1, 60 XP, 40 XP to level 2, 1 day, 3 tasks;
  badges showed 1 of 4 earned.
- Phone viewport 360 × 800 in Play mode: `scrollWidth = 360`, `clientWidth = 360`
  (no horizontal overflow), zero console errors/warnings.
- A completion arriving while Play was open increased XP/level, updated earned badges and
  created the confetti canvas (`document.querySelectorAll('canvas').length` went from 0 to 1).
  Confetti is also verified by component tests for the normal Play completion path; the
  storage-event simulation was used because Zeeshan's Play task list is still a placeholder.
- Reduced motion: covered by the Celebration component test (confetti skipped when
  `prefers-reduced-motion: reduce` matches). Animation code and transitions in these
  components also use `motion-reduce:` utilities.

### Screenshots

| File | What it shows |
| --- | --- |
| [`play-desktop.png`](play-desktop.png) | Play stats, badges and quiet XP summary at 1280 px |
| [`play-phone.png`](play-phone.png) | Same components at 360 px, no overflow |
| [`play-confetti-phone.png`](play-confetti-phone.png) | Confetti burst on a completion while Play is open |

## Follow-ups after merge / on the live site

- Re-run Lighthouse on the live URL in Calm (target ≥ 90 performance) and confirm scores.
- Re-test Play mode after Zeeshan's `PlayView`, `PlayTaskItem`, `FilterBar` and circular reveal
  are merged, including a completion with a real Play task row and reduced motion turned on.
- Test on a physical phone (360–390 px) and add a screenshot to the final report.
