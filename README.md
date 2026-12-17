# One List, Two Moods

A task list with two modes: **Calm** (light and minimal) and **Play** (dark, animated and gamified). Built for CS344 Web Engineering, Lab 14.

**Team:** Najiah Khalid, Zeeshan Haider, Bilal Ahmad
**Built with:** React, Vite, Tailwind CSS

## Run it

Needs Node 22.12 or newer.

```bash
npm install
npm run dev      # start the app
npm test         # run the tests
npm run lint     # check the code
npm run build    # production build
```

## Where things are

| Folder | Contents | Owner |
|---|---|---|
| `src/context/` | `TaskContext`: shared tasks | Najiah |
| `src/context/` | `ModeContext`: current mode | Zeeshan |
| `src/calm/`, `src/hooks/` | Calm mode, saving to the browser | Najiah |
| `src/play/`, `src/components/` | Play mode, mode toggle | Zeeshan |
| `src/game/` | XP, levels, streaks, badges | Bilal |
| `src/play/` | `StatsPanel`, `BadgeShelf`, `Celebration`, `QuietXpSummary` | Bilal |

Each person's tasks and the Git steps are in [PLAN.md](PLAN.md).
