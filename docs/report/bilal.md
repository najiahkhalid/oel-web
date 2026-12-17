# Report sections: Bilal Ahmad (draft)

## Individual contribution summary

**Branch:** `feature/gamification` · **Role:** gamification engine and quality/testing

I built the reward layer that turns Play mode into a game and keeps Calm mode quiet:

- Pure game rules in `src/game/gameLogic.js`: `applyCompletion`, `getLevel`, local-date streak
  logic, badge rules and display-streak helper.
- Unit tests in `src/game/gameLogic.test.js` (31 tests) and component tests in
  `src/play/gamification.test.jsx` (10 tests).
- Play components: `StatsPanel.jsx` (XP bar, level, streak), `BadgeShelf.jsx` (four badges,
  earned/locked), `Celebration.jsx` (confetti), `QuietXpSummary.jsx` (XP earned while focused).
- Wireframe: `docs/wireframes/play-gamification.svg` (phone and desktop).
- Quality evidence: Lighthouse report, JSON and phone-width screenshots in `docs/testing/`.

## Gamification choices and reasons

| Choice | Reason |
|---|---|
| Low / medium / high priority pays 10 / 20 / 30 XP | Simple, visible reward for effort. Calm adds medium tasks with no extra buttons; Play can offer priority controls. |
| XP is paid once per task (`xpAwarded`) | Ticking and unticking cannot farm points. `applyCompletion` only runs on the first completion. |
| Level = `floor(xp / 100) + 1`; progress = XP inside the level ÷ 100 | Easy to explain in one line, gives a full 0–100% bar every level, and matches the agreed rule in PLAN.md. |
| Streak counts days in a row with at least one completion | Rewards consistency, not volume. Two tasks on the same day keep the streak unchanged; the next day adds 1; a missed day restarts at 1. |
| Streak date saved as a local `YYYY-MM-DD` key, not UTC | `toISOString()` would roll the date over at 5 am in Pakistan, breaking late-night streaks. The helper uses local year/month/day. |
| Display streak shows 0 if the last completion was before yesterday | The saved streak only changes when a task is completed, so the UI calls `getDisplayStreak` to avoid showing a stale streak after a missed day. |
| Four badges: First Task, 10 Tasks, 3-Day Streak, Level 5 | One early win, one volume goal, one consistency goal and one long-term goal. The badge shelf shows locked badges too so users can see what to aim for. |
| Badges stored as ids and deduplicated against the new stats | A badge is never added twice, and saved badges are preserved. |
| Pure `applyCompletion` returning new objects | React StrictMode runs updater functions twice in development; mutating input stats would double-count. Tests assert the input object and badge array are untouched. |
| Calm XP is added to `unseenXp`; Play shows it once | Minimal Calm mode stays reward-free on screen, but the effort is not lost. Entering Play reveals "You earned N XP while you were focused" and clears `unseenXp`. |
| Quiet XP message copies `unseenXp` into local state before clearing | If it rendered straight from `stats.unseenXp`, clearing the value would hide the message immediately. It stays visible until dismissed or leaving Play. |
| Confetti on each new completion while Play is open, with a baseline ref | Celebrating on mount/page load would be confusing; the ref compares the previous `completedTotal` and only fires when it increases. |
| Confetti skipped when the user prefers reduced motion | Checked in two places: the component's `matchMedia` check and `canvas-confetti`'s `disableForReducedMotion` option. The visual layer respects system settings. |
| Stats use a `role="progressbar"` with value text, a `<dl>` for streak/completed, and labelled controls | Keeps the gamified layer usable with keyboard and screen readers; the Performance/Accessibility Lighthouse scores for Calm were both 100. |

### How this reconciles the two briefs

Calm mode stays light, quiet and minimal, yet fully functional: tasks completed there still
earn XP and badges silently. Play mode is dark, animated and rewarding: a gradient XP bar,
level, streak, trophy shelf, quiet-XP banner and confetti make progress feel alive. Because
both modes share one task list and one set of pure rules, switching modes never loses work or
changes the rules — only how much of the game layer is shown. The Play bundle is lazy-loaded
(`PlayView-*.js`), so Calm users never pay for confetti or Play components on first load.

## Testing results

Full evidence is in [`docs/testing/README.md`](../testing/README.md).

- `npm run lint` — clean, no warnings.
- `npm test` — 4 test files, **60 passed** (41 new: 31 game-rule tests + 10 component tests;
  19 existing tests unchanged and passing).
- `npm run build` — succeeds; Play mode is emitted as a separate chunk
  (`PlayView-*.js`, 20.17 kB / 6.99 kB gzip).
- Lighthouse mobile (production preview, Calm): **Performance 100, Accessibility 100,
  Best Practices 100, SEO 91**. FCP/LCP 0.8 s, TBT 0 ms, CLS 0. The single SEO deduction is
  an invalid `robots.txt` from the preview host, not a page issue. JSON:
  `docs/testing/lighthouse-calm-mobile.json`.
- Browser flow (Playwright Chromium): 3 Calm completions stored `xp: 60`, `unseenXp: 60`
  and `first-task`; entering Play showed the quiet-XP message, cleared `unseenXp` to 0 and
  kept the message visible; stats and badge shelf rendered correctly; completion while Play
  was open updated XP and created the confetti canvas.
- Phone-width test at 360 × 800: no horizontal overflow (`scrollWidth = 360`), zero console
  errors/warnings. Screenshots: `docs/testing/play-phone.png`, `play-desktop.png`,
  `play-confetti-phone.png`.

### Rules covered by new tests

High priority gives 30 XP; 100 XP is level 2; two tasks on one day keep the streak; the next
day adds 1; a missed day restarts at 1; a badge is never added twice; `unseenXp` grows only in
Calm; `applyCompletion` never mutates its input; local date is used instead of UTC. Component
tests cover all four badges earned/locked, quiet XP shown and cleared once, confetti only on
a new completion, and confetti skipped with reduced motion.

## Problems solved and what I learned

1. **StrictMode and pure state updates.** React calls state updater functions twice in
   development. Returning new stats and a new badges array every time made `applyCompletion`
   safe; a test checks the input is unchanged.
2. **Quiet XP disappearing.** The first version cleared `unseenXp` in an effect, which hid the
   banner at once because it read from the cleared value. Initialising local state from
   `unseenXp` before clearing fixed it; a lint warning about synchronous `setState` in an
   effect also disappeared.
3. **Confetti on page load.** Watching `completedTotal` blindly would celebrate when Play
   first opened. Keeping the previous value in a ref ensures only increases after mount fire.
4. **Local vs UTC dates.** Using local calendar parts avoided the Pakistan midnight-to-5am
   date bug and kept month/year rollovers correct.
5. **Testing canvas effects.** `canvas-confetti` was mocked in happy-dom for component tests,
   then checked in a real Chromium run (canvas created, screenshot captured) to verify the
   integration.

## Files I own

- `src/game/gameLogic.js`, `src/game/gameLogic.test.js`
- `src/play/StatsPanel.jsx`, `BadgeShelf.jsx`, `Celebration.jsx`, `QuietXpSummary.jsx`,
  `gamification.test.jsx`
- `docs/wireframes/play-gamification.svg`
- `docs/testing/` (README, Lighthouse JSON, screenshots)
- `docs/report/bilal.md`

No files owned by other members were modified.
