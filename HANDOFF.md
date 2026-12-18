# Handoff for Zeeshan: Play mode and the switch

Calm mode, the task logic and all the game features are finished and on `main`. What's missing is your part: **Play mode cannot show or complete tasks yet**, and the mode resets to Calm after a refresh. Once your part is merged, the app is complete.

The full plan is in [PLAN.md](PLAN.md).

## Start here

Needs Node 22.12 or newer.

```bash
git switch main
git pull
npm install
git switch -c feature/play-mode
npm run dev
```

To see where things stand, complete two tasks in Calm, then press **Play**. Bilal's stats and badges appear, but there is no task list.

## Already done: use it, don't rebuild it

| What | Where |
|---|---|
| Add, edit, complete, delete and save tasks | `useTasks()` |
| XP, levels, streaks, badges | `src/game/gameLogic.js`, runs automatically in `toggleTask` |
| Stats, badges, confetti, quiet XP message | Already placed in `PlayView.jsx` |
| Calm mode, a useful example for your task row | `src/calm/` |

```js
import { useTasks } from '../context/useTasks.js'

const { tasks, sessionCompletions, addTask, editTask, toggleTask, deleteTask } = useTasks()

addTask('Read chapter 4', 'high')       // priority: 'low' | 'medium' | 'high'
editTask(task.id, { priority: 'low' })  // title, priority, or both
toggleTask(task.id)                     // XP and confetti happen by themselves
deleteTask(task.id)
```

A task is `{ id, title, done, priority, createdAt, completedAt, xpAwarded }`. Show the XP value with `xpForPriority(task.priority)` from `src/game/gameLogic.js`.

## What to build, in this order

Commit after each step. Steps 1 to 4 are essential.

### 1. Remember the mode: `src/context/ModeContext.jsx`
- Replace `useState` with `useLocalStorage('oel-web.mode', cleanMode)` from `src/hooks/`.
- Define `cleanMode` outside the component. It returns `'play'` for `'play'`, and `'calm'` for anything else.
- **Done when** refreshing in Play stays in Play.

### 2. Play layout and task list: `src/play/PlayView.jsx`, `PlayTaskItem.jsx` (new)
- Header with title and mode button, then an add-task form with low / medium / high buttons.
- Each row: complete, edit, delete, change priority, and the XP it is worth.
- Leave gaps between sections; Bilal's cards currently touch each other.
- Keep `<Celebration />` and `<QuietXpSummary />` in the page at all times.
- Lock the priority of completed tasks. Their XP has already been paid, so changing it would be misleading.
- Show a friendly message when there are no tasks.
- **Done when** completing a high priority task in Play adds 30 XP and shows confetti.

### 3. Filters: `src/play/FilterBar.jsx` (new)
- All / active / done, with a message when a filter has no tasks.

### 4. Colours and animations: `src/index.css`
- Adjust the Play colours; starter ones are there. Keep text easy to read.
- Animate tasks being added, completed and removed, using `motion/react`.
- Import `motion` only inside `src/play/`, so Calm stays small.
- Wrap Play in `<MotionConfig reducedMotion="user">` to respect the system setting.

### 5. Circular reveal: `ModeContext.jsx`
The new mode spreads out in a circle from the button. This approach was tested in Chrome.

**a.** Create `src/play/loadPlayView.js`. Without it, the first reveal shows an empty page while React loads Play mode.

```js
let loaded = null

export async function preloadPlayView() {
  loaded = await import('./PlayView.jsx')
}

// Once preloaded, React gets the page immediately instead of showing an empty fallback.
export function loadPlayView() {
  return loaded ? { then: (resolve) => resolve(loaded) } : import('./PlayView.jsx')
}
```

**b.** In `src/App.jsx`, import `loadPlayView` and use `lazy(loadPlayView)`. You can change this file.

**c.** In `toggleMode(event)`:
1. Read the button's position from `event.currentTarget` first. It is no longer available after an `await`.
2. When going to Play, `await preloadPlayView()`.
3. Call `document.startViewTransition(() => flushSync(() => setMode(next)))`. `flushSync` comes from `react-dom`.
4. After `await transition.ready`, animate `clipPath` from `circle(0 at x y)` to a circle that covers the screen, using `document.documentElement.animate` with `pseudoElement: '::view-transition-new(root)'`.

**d.** In `src/index.css`, turn off the browser's default fade:

```css
::view-transition-old(root),
::view-transition-new(root) {
  animation: none;
}
```

**e.** Switch instantly if `document.startViewTransition` does not exist or the user prefers reduced motion. Ignore extra clicks while a switch is running.

### 6. Momentum pulse: `src/components/ModeToggle.jsx`
- In Calm, pulse the button gently once `sessionCompletions` reaches 3. It must never switch by itself.
- Turn the pulse off for reduced motion.

### 7. Wireframe and report
- `docs/wireframes/play-mode.svg` (or PNG): Play on phone and desktop, and the switch.
- `docs/report/zeeshan.md`: how the two sets of requirements were reconciled, your colour and animation choices, one problem you solved, and your contribution.

**Short on time?** Skip step 6 first, then step 5. Don't skip the wireframe or report.

## Check before you finish

- [ ] Add, edit, complete, delete and change priority all work in Play
- [ ] Tasks match in both modes, and the mode survives a refresh
- [ ] Unticking and re-ticking gives no extra XP
- [ ] XP earned in Calm is announced when entering Play
- [ ] Nothing overflows at 360px width
- [ ] Everything works with the keyboard alone, and every button has a label
- [ ] Reduced motion turns off the reveal, pulse and animations
- [ ] No errors in the browser console
- [ ] A few tests for the task row, filters and saved mode (see `src/calm/CalmView.test.jsx` for an example)

## Submit your work

```bash
npm run lint
npm test
npm run build
git add .
git commit -m "Describe what you added"
git fetch origin
git merge origin/main
git push -u origin feature/play-mode
```

Open a pull request into `main`. Najiah reviews it before it is merged. Use your own GitHub account and commit in small steps, as this shows your contribution.

Please also leave a short review comment on Bilal's pull request (#2), since you were its planned reviewer.

## Project status

- [x] Najiah: setup, task logic, Calm mode, wireframe, report draft
- [x] Bilal: game logic, stats, badges, confetti, tests, wireframe, report draft
- [x] Zeeshan: everything above (pull request `feature/play-mode`)
- [ ] Najiah: live link on Vercel
- [ ] Bilal: repeat speed and phone tests on the finished live site
- [ ] All: combine the report, then the final checklist in PLAN.md, section 8
