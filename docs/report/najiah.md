# Report sections: Najiah Khalid (draft)

## Project overview

One List, Two Moods is a task list website that answers two opposite design briefs with one application. Calm mode is light, quiet and fast. Play mode is dark, animated and gamified. Both modes show the same tasks, so switching changes how the app feels without losing any work.

The app is built with React, Vite and Tailwind CSS. Tasks are saved in the browser, so no account or server is needed.

## Calm mode: design choices

| Choice | Reason |
|---|---|
| Calm is the default mode | New users meet the simplest version first |
| One input, one list, one mode button | The brief asks for few interactive elements |
| No priority buttons; new tasks are medium priority | Fewer decisions when adding a task. Priority can be changed in Play mode |
| Click a title to edit it | Avoids a separate edit button on every row |
| Delete appears on hover with a mouse, always on touch screens | Keeps desktop clean, but phones have no hover |
| Off-white background, dark text, one green accent | Light scheme where colour only marks actions and completed tasks |
| Single column, buttons at least 44px | Works on a 360px phone and is easy to tap |
| System fonts, no images | Nothing extra to download |
| Play mode's code loads only when opened | Calm users never wait for animations they are not using |

## Task logic

- The task rules are plain functions in `taskData.js`, separate from React, so they can be tested directly.
- A task pays XP only the first time it is completed, so ticking and unticking cannot earn extra points.
- Saved data is checked when the app opens. Damaged entries are repaired or skipped instead of crashing the app.
- Changes made in one browser tab appear in other open tabs.

## A problem we solved

Pressing Enter saved an edited title, but the editor opened again immediately. Saving moved keyboard focus to the title button, and the same key press then activated that button. An automated test caught it, and stopping the key's default action fixed it.
