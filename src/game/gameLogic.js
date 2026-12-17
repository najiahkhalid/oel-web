// Owner: Bilal. Placeholders with the agreed signatures (see PLAN.md, sections 3 and 4).
// Keep these pure: return new objects and never change the ones passed in.

// task: the task just completed. now: timestamp in ms. mode: 'calm' | 'play'.
// Returns new stats; in Calm mode the XP is also added to unseenXp.
// oxlint-disable-next-line no-unused-vars
export function applyCompletion(stats, task, now, mode) {
  return stats
}

// TODO: level = floor(xp / 100) + 1, progress = 0 to 1 towards the next level.
// oxlint-disable-next-line no-unused-vars
export function getLevel(xp) {
  return { level: 1, progress: 0 }
}
