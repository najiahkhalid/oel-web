# Lab 14 Group Plan: Task List Website (CS344)

**Team:** Najiah Khalid, Zeeshan Haider, Bilal Ahmad
**Stack:** React + Vite + Tailwind CSS
**Time:** tonight / tomorrow, roughly 6-7 hours per person

## 1. Context

The lab asks for one task list app that satisfies two opposite briefs: minimal, light and fast, and also dark, animated and gamified. Marks come from two rubric rows:

| Rubric row | What 5/5 needs | How we earn it |
|---|---|---|
| R3 Modern Solutions | All appropriate modern tools, and a modern working solution | React, Vite, Tailwind, lazy loading, live deployment |
| R4 Team Response | Active, supportive contribution from each member | Equal parts, commits from all three, reviewed pull requests, contribution table |

The brief also explicitly asks for wireframes, a way to move between the two designs, and documented design choices with reasons.

## 2. Our idea: "One list, two moods"

The app has the same tasks and two modes:

- **Calm mode (default):** light, little text, one input and a list. Meets Requirement Set 1.
- **Play mode:** dark and vibrant, with animations, filters, XP, levels, streaks, badges and confetti. Meets Requirement Set 2.

Three things make it more than a theme toggle:

1. **Circular reveal:** the new mode spreads out from the toggle button.
2. **Quiet XP:** tasks completed in Calm still earn XP, but silently. On entering Play, the user sees "You earned 40 XP while you were focused".
3. **Momentum nudge:** after 3 completions in one Calm session, the toggle gently pulses to invite the user into Play. It never switches by itself.

Play mode's code loads only when it is opened, so Calm stays fast. This is our strongest argument that the two requirement sets are truly reconciled.

**Must have:** add, edit, complete and delete tasks; data survives refresh; both modes; XP, levels, streak, badges; works on a phone.
**Only if time remains:** drag to reorder, sounds, due dates.

## 3. Who does what

Each person owns separate files, which avoids merge conflicts. Everyone has code, a wireframe, a review and a report section.

### Najiah Khalid: task core and Calm mode
Branch: `feature/calm-core`

- Create the Vite project, Tailwind setup, folder structure and placeholder files from section 4. **Do this first; the others need it.**
- `src/context/TaskContext.jsx`: add, edit, toggle and delete tasks
- `src/hooks/useLocalStorage.js`: save and load, falling back to defaults if stored data is broken
- `src/calm/CalmView.jsx`, `CalmTaskItem.jsx`, `AddTask.jsx`
- Friendly empty state; ignore blank tasks; usable at 360px width
- Wireframe: Calm mode, phone and desktop
- Report: project overview, Calm design choices
- Reviews Zeeshan's pull request

### Zeeshan Haider: Play mode and the switch
Branch: `feature/play-mode`

- `src/context/ModeContext.jsx`: current mode, remembered after refresh
- `src/components/ModeToggle.jsx`: circular reveal (View Transitions API, with an instant switch where unsupported) and the momentum pulse
- `src/index.css`: light and dark colour variables
- `src/play/PlayView.jsx`, `PlayTaskItem.jsx`, `FilterBar.jsx` (all / active / done, priority buttons)
- Task animations using the `motion` library
- Respect the "reduce motion" system setting
- Wireframe: Play mode and the transition between modes
- Report: how we reconciled the two requirement sets, colour and animation choices
- Reviews Bilal's pull request

### Bilal Ahmad: gamification and quality
Branch: `feature/gamification`

- `src/game/gameLogic.js`: pure functions for XP, levels, streaks and badges
- `src/game/gameLogic.test.js`: Vitest tests for those functions
- `src/play/StatsPanel.jsx`: XP bar, level and streak
- `src/play/BadgeShelf.jsx`, `Celebration.jsx` (`canvas-confetti`), `QuietXpSummary.jsx`
- Lighthouse run and phone testing on the live site, with screenshots
- Wireframe: stats panel, badges and celebration
- Report: gamification choices, testing results
- Reviews Najiah's pull request

**Game rules:** low / medium / high priority gives 10 / 20 / 30 XP. Level = `floor(xp / 100) + 1`. Streak = days in a row with at least one completion. Badges: First Task, 10 Tasks, 3-Day Streak, Level 5. Each task pays XP only once, so ticking and unticking cannot farm points.

### Repo owner (whoever creates the repo), about 15 extra minutes
Create the repo, add collaborators, connect it to Vercel for the live link, merge the final version, upload the zip.

## 4. Agree on this before coding

These shapes let all three work at once. Do not change them without telling the group.

```js
// Task
{ id, title, done, priority: "low" | "medium" | "high",
  createdAt, completedAt, xpAwarded: false }

// Stats
{ xp, completedTotal, streak, lastCompletedDate, badges: [], unseenXp }

// Najiah provides
useTasks() // { tasks, stats, sessionCompletions, addTask(title, priority),
           //   editTask(id, changes), toggleTask(id), deleteTask(id), clearUnseenXp() }

// Zeeshan provides
useMode()  // { mode: "calm" | "play", toggleMode(event) }

// Bilal provides (Najiah calls the first inside toggleTask)
applyCompletion(stats, task, now, mode) // returns new stats; adds to unseenXp in Calm
getLevel(xp)                            // { level, progress }
```

`App.jsx` shows `CalmView` or a `React.lazy` loaded `PlayView`. Calm adds tasks as medium priority, so it needs no extra buttons.

## 5. Timeline

| Stage | Time | Najiah | Zeeshan | Bilal |
|---|---|---|---|---|
| 1. Agree | 30 min | Together: read this plan, confirm section 4 | Same | Same |
| 2. Setup | 45 min | Project skeleton pushed to `main` | Wireframe | Wireframe, then game logic |
| 3. Build | 2.5-3 h | Task core, then Calm (wireframe first) | Mode switch, then Play | Tests, then stats and badges |
| 4. Merge | 1 h | Merges first | Merges third | Merges second |
| 5. Test and fix | 45 min | Fix own bugs | Fix own bugs | Lighthouse, phone testing |
| 6. Report | 1 h | Own sections | Own sections | Own sections, then assemble |
| 7. Submit | 15 min | Together: final check; repo owner uploads | Same | Same |

If you are running late, cut in this order: badge shelf animation, momentum pulse, filters. Never cut the report or the final testing.

## 6. GitHub workflow

**Repo owner:** create the repo, then Settings > Collaborators > add both members. They must accept the email invitation.

**Everyone, once** (use the email linked to your own GitHub account, or your commits will not be credited to you):
```bash
git config --global user.name "Your Name"
git config --global user.email "your-github-email"
git clone <repo-url>
cd <repo-folder>
npm install     # after Najiah has pushed the skeleton
git switch -c feature/your-branch
```

**While working,** commit each small finished piece:
```bash
git add .
git commit -m "Add XP progress bar"
git push -u origin feature/your-branch
```

**When finished:**
1. Bring in the latest code: `git fetch origin`, then `git merge origin/main`. Fix any conflicts and check the app runs.
2. Open a pull request into `main`.
3. Your reviewer runs it, leaves at least one useful comment, and approves.
4. Merge.

**Rules:** after the skeleton, nobody pushes directly to `main`. Each person pushes their own work from their own account. Never commit `node_modules`.

**Public or private?** A public repo lets other groups copy your work, and the rubric gives 0 for plagiarism. Collaborators work the same on a private repo, so keep it private until marking is done unless the instructor wants it public. Keep registration numbers out of a public repo.

## 7. Description document

One Word or PDF file, about 4-6 pages:

1. Title page: course, lab, three names, registration numbers, section
2. Overview, live link and repo link
3. Wireframes, next to final screenshots
4. How we reconciled the requirements: a table of each requirement and the feature that meets it
5. Design choices and the reason for each
6. Tools used and why
7. Testing: Lighthouse scores and phone screenshots
8. **Individual contributions:** name, features, files, report sections, pull request links
9. Challenges and what we learned

## 8. Final check before submitting

- [ ] `npm install`, `npm test` and `npm run build` work in a fresh clone
- [ ] Add, edit, complete and delete work in both modes
- [ ] Tasks, stats and mode survive a refresh
- [ ] Unticking and re-ticking a task gives no extra XP
- [ ] XP earned in Calm appears when entering Play
- [ ] Layout works at 360px and on a real phone
- [ ] App is usable with keyboard only, and with reduced motion on
- [ ] Lighthouse mobile performance in Calm is 90 or higher (our own target)
- [ ] All three members have commits and a reviewed pull request
- [ ] Each member can explain the whole app, not only their own part
- [ ] Zip has source code and the document, without `node_modules` or `.git`
- [ ] Zip is named `Name – Registration No. – Section`

**Ask Ms. Naema Asif:**
- The sheet says one member submits for the group, but also "each submission is individual". Which is it, and whose name goes on the zip?
- What is the exact LMS deadline?

