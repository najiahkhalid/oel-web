# Handoff for Bilal and Zeeshan

`main` now holds the React version of our lab. Najiah's part (project setup, task logic, Calm mode) is finished. Play mode and the game features are placeholders waiting for you.

We are using React, Vite and Tailwind because the rubric gives marks for using a modern tool or framework. Please build your part fresh on top of this setup.

You can both start now and work at the same time. The full plan is in [PLAN.md](PLAN.md).

## Start here

Needs Node 22.12 or newer.

```bash
git switch main
git pull
npm install
npm run dev
```

Create your branch: Zeeshan uses `feature/play-mode`, Bilal uses `feature/gamification`.

```bash
git switch -c feature/your-branch
```

## What you can already use

```js
import { useTasks } from '../context/useTasks.js'
import { useMode } from '../context/useMode.js'

const { tasks, stats, sessionCompletions, addTask, editTask, toggleTask, deleteTask, clearUnseenXp } = useTasks()
const { mode, toggleMode } = useMode()

addTask('Read chapter 4', 'high')       // priority: 'low' | 'medium' | 'high'
editTask(task.id, { priority: 'low' })  // title, priority, or both
```

- Tasks and stats are saved automatically. Do not write them to `localStorage` yourself.
- A task pays XP only the first time it is completed. This is already handled.
- `sessionCompletions` counts first-time completions since the page was opened, in either mode.
- `motion` and `canvas-confetti` are already installed.
- Colours are Tailwind classes such as `bg-page`, `bg-surface`, `text-ink`, `text-muted`, `border-line` and `bg-accent`. They change with the mode.

## Zeeshan: Play mode and the switch

| File | What to build |
|---|---|
| `src/context/ModeContext.jsx` | Remember the mode after a refresh. Run the circular reveal when the mode changes |
| `src/components/ModeToggle.jsx` | A clear Calm / Play button. It pulses gently after 3 completions in Calm, but never switches by itself |
| `src/index.css` | Final Play colours (starter ones are there) and the reveal animation |
| `src/play/PlayView.jsx` | Page layout: header, add-task form with low / medium / high buttons, filters and list. Bilal's components are already placed in it |
| `src/play/PlayTaskItem.jsx` (new) | Animated task row: complete, edit, delete, change priority |
| `src/play/FilterBar.jsx` (new) | All / active / done buttons |

**Suggested order:** saved mode, Play layout and list, filters, animations, then the circular reveal and pulse.

**How the circular reveal works:** find the centre of the toggle button, call `document.startViewTransition` to change the mode, then animate the new page's `clip-path` from `circle(0)` to a circle that covers the screen. Switch instantly if the browser does not support it or the user prefers reduced motion.

Also yours: a wireframe of Play mode and the switch in `docs/wireframes/`, and your report sections in `docs/report/zeeshan.md`.

**Tips**
- To remember the mode, use `useLocalStorage(key, clean)` from `src/hooks/`. The `clean` function must return `'calm'` or `'play'` for any input.
- Inside `startViewTransition`, wrap the mode change in `flushSync` from `react-dom`. Otherwise React may update too late for the animation.
- Play mode is downloaded when first opened. Run `await import('../play/PlayView.jsx')` before starting the reveal, or it may reveal an empty page.
- Import animations from `motion/react`, and only in `src/play/`, so Calm stays small.
- Respect the "reduce motion" system setting.

## Bilal: gamification and quality

| File | What to build |
|---|---|
| `src/game/gameLogic.js` | `applyCompletion` and `getLevel`. **Do this first:** XP stays at 0 until it is done |
| `src/game/gameLogic.test.js` (new) | Tests for XP, levels, streaks and badges |
| `src/play/StatsPanel.jsx` | XP bar, level and streak |
| `src/play/BadgeShelf.jsx` | All four badges, showing which are earned and which are locked |
| `src/play/Celebration.jsx` | Confetti with `canvas-confetti` when a task is completed. Skip it if the user prefers reduced motion |
| `src/play/QuietXpSummary.jsx` | "You earned 40 XP while you were focused", shown when entering Play with `unseenXp` above 0 |

**Suggested order:** game logic with its tests, stats panel, badges, quiet XP message, then confetti.

Also yours: a wireframe of the stats and badges in `docs/wireframes/`, Lighthouse and phone testing, and your report sections in `docs/report/bilal.md`.

**Agreed rules:** low / medium / high gives 10 / 20 / 30 XP. Level is `floor(xp / 100) + 1`. The streak counts days in a row with at least one completion. Badges are First Task, 10 Tasks, 3-Day Streak and Level 5. Tell the group if you want to change them.

**Useful tests:** high priority gives 30 XP; 100 XP is level 2; two tasks on one day keep the streak the same; completing on the next day adds 1; missing a day restarts it at 1; a badge is never added twice; `unseenXp` grows only in Calm.

**Tips**
- `applyCompletion` must return a new object and never change the one it receives. React runs it twice in development to catch this.
- In Calm mode, add the XP to both `xp` and `unseenXp`.
- Save `lastCompletedDate` as a local date like `2026-12-17`. `toISOString()` uses UTC, which gives the wrong day in Pakistan between midnight and 5 am.
- The saved streak only changes when a task is completed. When displaying it, show 0 if the last completion was before yesterday.
- For confetti, watch for `stats.completedTotal` going up while Play is open, so it does not fire on page load.
- In `QuietXpSummary`, copy `unseenXp` into state before calling `clearUnseenXp()`, or the message will disappear immediately.

## When your part is finished

```bash
npm run lint
npm test
npm run build
git add .
git commit -m "Describe what you added"
git fetch origin
git merge origin/main
git push -u origin feature/your-branch
```

Then open a pull request into `main`. Bilal merges first, then Zeeshan. Zeeshan reviews Bilal's pull request and Najiah reviews Zeeshan's.

- Please do not push directly to `main`.
- Try to change only your own files. If you need something changed in someone else's, ask them.
- Commit in small steps from your own GitHub account, as this shows your contribution.

## Status

- [x] Project setup, task logic, Calm mode, Calm wireframe, Najiah's report draft
- [ ] Bilal: game logic and tests
- [ ] Bilal: stats, badges, confetti, quiet XP message
- [ ] Zeeshan: mode switch and saved mode
- [ ] Zeeshan: Play mode
- [ ] All: wireframes and report sections
- [ ] Bilal: Lighthouse and phone testing on the live site
- [ ] All: final checklist in PLAN.md, section 8
