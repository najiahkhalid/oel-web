# Individual Contribution Record

> **CS344 Web Engineering — Lab 14 Open-Ended Lab (Group of 3)**
> Update the placeholders below with every member's exact work before submitting to the LMS so
> the report clearly documents each person's contribution.

## Bilal Ahmad — **Bilal-Ahmad6** (GitHub)

**Contribution:** Core application — implementation, dual-mode design system, gamification
engine, accessibility, testing and documentation.

| Area | Work done | Files |
| --- | --- | --- |
| Project setup | Initialised the repository structure and Git workflow; authored the first commit on `main` | `README.md`, repo config |
| Application shell | Semantic single-page layout: header with mode switch, progress HUD, composer, filters, task list, empty state, footer, toast and confetti canvas | `index.html` |
| Dual-mode design system | Complete CSS token architecture for the Calm (light minimal) and Quest (dark vibrant) skins, animated aurora background, glass cards, neon controls, responsive breakpoints, reduced-motion and focus styles | `css/styles.css` |
| Task management logic | Add, complete, edit (inline + double-click), delete, filter (All/Active/Done), clear completed, reset with confirmation, `localStorage` persistence and corrupt-storage guards | `js/app.js` |
| Gamification engine | XP (+25/task), level curve (100 XP/level), perfect-day bonus (+40 XP), daily streak, five badges, animated XP bar, reward toast, canvas confetti, accessible mode switch | `js/app.js` |
| UX & accessibility | Keyboard shortcuts (`Ctrl/Cmd+K`, Enter/Esc editing), focus restoration after re-render, ARIA roles/labels, live regions, skip link, reduced-motion support | `index.html`, `js/app.js`, `css/styles.css` |
| Verification | End-to-end browser testing with Playwright: mode toggle, add/edit/delete/filter flows, XP/streak/badge calculations, persistence, mobile 390 px layout, zero console errors | manual/Playwright test run |
| Documentation | Design rationale, feature list, contribution record | `docs/DESIGN.md`, `docs/CONTRIBUTIONS.md`, `README.md` |

**Participation:** Built and pushed the complete initial version of Twofold to the shared
repository, set up the project structure for the team, and verified the app in a real browser.

---

## Najiah Khalid — **najiahkhalid** (GitHub, repo owner)

**Contribution:** _To be completed by the team — e.g. report write-up, wireframes, presentation,
testing, review._

| Area | Work done | Files / evidence |
| --- | --- | --- |
| _TBD_ | _TBD_ | _TBD_ |

---

## Zeeshan Haider Awan — **zeeshanhxider** (GitHub)

**Contribution:** Design process, review and bug fixing, gamification and UX improvements,
browser testing, and the description document.

| Area | Work done | Files |
| --- | --- | --- |
| Wireframes | Low-fidelity wireframes for Calm and Quest on desktop and mobile, plus the mode-switch interaction flow | `docs/wireframes/wireframes.html`, `docs/wireframes/wireframes.png` |
| Code review & bug fixes | Found and fixed: XP lost when clearing/deleting finished tasks; completion pulse never showing (row re-rendered before the animation); "+XP" toast overwriting the perfect-day toast; streak never resetting after a missed day; Calm delete button invisible on touch screens; whole list replaying its slide-in on every tick; hidden aurora animating in Calm; Quest tagline never swapping; light flash on reload in Quest | `js/app.js`, `css/styles.css`, `index.html` |
| Calm mode refinement | Calm progress panel reduced to a single "Today 2/5" line with a hairline bar (level/XP/streak still tracked silently), to better meet "minimal text, few elements" | `css/styles.css`, `js/app.js` |
| Gamification features | Quest difficulty (Easy 10 / Normal 25 / Hard 50 XP) with a picker and clickable XP chips, banked XP model, new "Boss slayer" badge, level-up and badge-unlock celebrations, queued reward toasts, confetti from the ticked row | `js/app.js`, `css/styles.css`, `index.html` |
| Mode switch transition | Circular reveal from the toggle using the View Transitions API, with fallback and reduced-motion support | `js/app.js`, `css/styles.css` |
| Testing | Automated Playwright test, 38 checks on desktop and a 390 px touch phone, all passing; screenshots for the report | `tests/e2e_test.py`, `docs/screenshots/` |
| Documentation | Updated README and design rationale; wrote the lab description document (report) | `README.md`, `docs/DESIGN.md`, report `.docx` |

**Participation:** Reviewed the first version against both requirement sets, then fixed the
defects and added features on the `zeeshan/improvements` branch. Verified everything in a real
browser and prepared the report and submission package for the team.

---

## Shared responsibilities

- Final review of the app and report by all three members.
- LMS zip packaging (Name – Registration No. – Section): prepared by Zeeshan Haider Awan.
- _TBD: demo/presentation._
