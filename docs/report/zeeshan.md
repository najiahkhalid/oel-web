# Report sections: Zeeshan Haider (draft)

## Individual contribution summary

**Branch:** `feature/play-mode` · **Role:** Play mode and the switch between the two modes

I built everything the user sees and touches in Play mode, and the way the app moves between Calm and Play:

- `src/context/ModeContext.jsx`: the current mode, saved in the browser so it survives a refresh, and the circular reveal.
- `src/components/ModeToggle.jsx`: the mode button, with the momentum pulse after three completions in Calm.
- `src/play/PlayView.jsx`: the Play page layout. It places Bilal's stats, badges, confetti and quiet XP message around my quest list.
- `src/play/PlayAddTask.jsx`, `PlayTaskItem.jsx`, `FilterBar.jsx`, `filters.js`, `priority.js`, `loadPlayView.js`: adding quests with a priority, the quest rows, filters and the preloader for the reveal.
- `src/index.css`: the colours of both modes, the Play backdrop, the reveal and the pulse.
- Tests: `src/play/PlayView.test.jsx` (8 tests).
- Wireframe: `docs/wireframes/play-mode.svg` (Play on phone and desktop, and the switch).

## How we reconciled the two sets of requirements

The two briefs are not averaged. Each gets its own complete mode, both built on one task list and one set of rules:

| Requirement | Where it is met | How |
|---|---|---|
| Set 1: minimalist, clean, simple | Calm | One input, one list, one mode button. Priority, XP and filters are not shown |
| Set 1: light colours, little text, few controls | Calm | Off-white page, dark text, one green accent |
| Set 1: mobile first, fast loading | Calm | Play's code, `motion` and confetti load only when Play opens. Calm downloads one script |
| Set 2: rich, engaging, interactive | Play | Animated quest rows, floating +XP, confetti, sections that rise in, circular reveal |
| Set 2: dark, vibrant, many controls | Play | Deep violet with neon pink, cyan and gold; priority buttons, filters, edit, delete and priority chips |
| Set 2: gamification | Play | XP per priority, levels, streak, badges (Bilal), the XP each quest is worth, locked priority once paid |

Three things connect the two modes, so the app is more than a theme toggle:

1. **Quiet XP.** Tasks completed in Calm still earn XP, without showing it. Opening Play reveals it: "You earned 40 XP while you were focused".
2. **Momentum nudge.** After three completions in one Calm session, the Play button pulses gently. It invites the user in, but never switches by itself, so Calm stays calm.
3. **Circular reveal.** Pressing the button spreads the new mode out in a circle from the button, so the change feels like stepping into a different room rather than a page reload.

## Colour choices

| Choice | Reason |
|---|---|
| Colours are CSS variables, switched by `data-mode` on `<html>` | One attribute changes the whole app. Components use the same class names (`bg-page`, `text-ink`) in both modes |
| Play page `#120b24`, cards `#1f1539`, text `#f6f2ff` | Dark enough to make the neon colours glow, with text far above the 4.5:1 contrast minimum |
| Muted text `#b5a9d6` | 7.8:1 on the cards, so even secondary text stays readable. All Play text colours measure at least 6:1 |
| Low = cyan `#5eead4`, medium = gold `#fde047`, high = pink `#ff7ab6` | Each priority has its own colour, used on its button, its chip and a stripe down the row, so a list can be scanned at a glance |
| Gradient pink → violet → cyan for the Add button, active filter and title | Gives Play one recognisable "game" signature without adding more colours |
| Calm keeps priority colours neutral | Calm never shows priority, so it should not carry its colours either |

## Animation choices

| Animation | Reason |
|---|---|
| Circular reveal (View Transitions API) | Makes the switch itself part of the experience, and starts from the button, so it is clear what caused it |
| Play's code is preloaded before the reveal | Without it the first reveal would uncover an empty page while React loads Play |
| Quests slide in when added and slide away when deleted; the rest close the gap | Shows clearly what changed in the list |
| Checkbox pops and a "+30 XP" badge floats up on first completion | Immediate reward next to the task, on top of Bilal's confetti |
| Sections rise in one after another when Play opens | Play feels alive the moment it appears |
| Pulse on the Play button: four soft rings, then it stops | Noticeable once, never nagging |
| `motion` imported only inside `src/play/` | Calm users never download the animation library |
| Reduced motion turns everything off | The reveal becomes an instant switch, the pulse stops, rows stop moving (`MotionConfig reducedMotion="user"`), and Bilal's confetti is skipped |

## A problem I solved

**Making the circular reveal work with React.** The browser takes a picture of the old page, runs our update, then animates to the new one. Three things had to happen in the right order:

1. The button's position has to be read first. After waiting for Play's code to load, `event.currentTarget` is already empty.
2. Play's code has to be loaded before the transition starts. Play is lazy loaded, so otherwise the reveal would uncover React's empty Suspense fallback. `loadPlayView.js` keeps the loaded module and hands it to `React.lazy` straight away.
3. React has to paint inside the browser's callback. It normally paints a little later, so the update is wrapped in `flushSync`.

Fast double clicks could also start a second switch halfway through the first, so extra clicks are ignored until the switch has finished. In a Chromium check, normal motion used exactly one view transition per switch, reduced motion used none, and the half-way screenshot showed the finished Play page inside the circle.

**The +XP badge was cut off.** The first version floated the badge up from the top of the row, but the row hides anything outside its edges, so the badge was clipped. Starting it near the bottom of the row keeps the whole float inside.

## Other decisions

- **Priority is locked once XP has been paid**, not only while the task is ticked. A task that was completed and then unticked has already paid its XP, so changing its priority would show a value the user never earned.
- **A broken or unknown saved mode opens Calm**, the safe default.
- **A small script in `index.html`** applies the saved mode before React loads, so reopening the app in Play does not flash white first.

## Testing

- `npm run lint`: clean. `npm test`: **68 passed** (8 new). `npm run build`: succeeds.
- New tests: a high priority quest gives 30 XP and locks its priority; unticking and re-ticking gives no extra XP; changing priority, editing and deleting; filters and the empty filter message; the mode survives a refresh with the same tasks; a broken saved mode opens Calm; the nudge appears after three Calm completions without switching.
- Browser check in Chromium (15 checks, all passed): no horizontal scrolling at 360px in either mode; Calm XP announced in Play; every control has a label; a quest can be added as high priority, completed and edited with the keyboard alone, with a visible focus ring; reduced motion turns off the reveal, the pulse and row movement; no console errors.
- Bundle: Calm loads one script (73 kB gzip). Play's code, including `motion`, is a separate 47 kB gzip file that downloads only when Play opens.

## Files I own

- `src/context/ModeContext.jsx`, `src/components/ModeToggle.jsx`, `src/index.css`
- `src/play/PlayView.jsx`, `PlayAddTask.jsx`, `PlayTaskItem.jsx`, `FilterBar.jsx`, `filters.js`, `priority.js`, `loadPlayView.js`, `PlayView.test.jsx`
- `docs/wireframes/play-mode.svg`, `docs/report/zeeshan.md`

Changed outside my files: `src/App.jsx` (lazy load through the preloader, as the handoff asked) and `index.html` (a five-line script that applies the saved mode before the first paint).
