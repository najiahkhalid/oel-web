// Owner: Bilal. Pure game rules: XP, levels, streaks and badges.
// Every function returns new objects and never changes the ones passed in.

export const XP_PER_PRIORITY = { low: 10, medium: 20, high: 30 }
export const XP_PER_LEVEL = 100

// The four badges in display order. `earned(stats)` decides when each one unlocks.
export const BADGES = [
  {
    id: 'first-task',
    label: 'First Task',
    description: 'Complete your first task',
    earned: (stats) => stats.completedTotal >= 1,
  },
  {
    id: 'ten-tasks',
    label: '10 Tasks',
    description: 'Complete 10 tasks',
    earned: (stats) => stats.completedTotal >= 10,
  },
  {
    id: 'three-day-streak',
    label: '3-Day Streak',
    description: 'Complete a task three days in a row',
    earned: (stats) => stats.streak >= 3,
  },
  {
    id: 'level-five',
    label: 'Level 5',
    description: 'Reach level 5',
    earned: (stats) => getLevel(stats.xp).level >= 5,
  },
]

export const BADGE_IDS = BADGES.map((badge) => badge.id)

export function xpForPriority(priority) {
  return XP_PER_PRIORITY[priority] ?? XP_PER_PRIORITY.medium
}

// Local calendar day (not UTC), so the day flips at local midnight.
// `toISOString()` would give the wrong date in Pakistan between midnight and 5 am.
export function dateKey(now) {
  const date = now instanceof Date ? now : new Date(now)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function previousDateKey(now) {
  const date = new Date(now)
  date.setDate(date.getDate() - 1)
  return dateKey(date)
}

function count(value) {
  return Number.isFinite(value) && value >= 0 ? value : 0
}

// Returns a new stats object for one first-time completion.
// task: the completed task. now: timestamp in ms. mode: 'calm' | 'play'.
// In Calm mode the XP also adds to unseenXp, to be revealed when Play opens.
export function applyCompletion(stats, task, now, mode) {
  const current = stats ?? {}
  const timestamp = now ?? Date.now()
  const gained = xpForPriority(task?.priority)

  const xp = count(current.xp) + gained
  const completedTotal = count(current.completedTotal) + 1
  const today = dateKey(timestamp)
  const yesterday = previousDateKey(timestamp)
  const savedStreak = count(current.streak)

  let streak
  if (current.lastCompletedDate === today) {
    // Another task on the same day keeps the streak as it is.
    streak = Math.max(1, savedStreak)
  } else if (current.lastCompletedDate === yesterday) {
    streak = savedStreak + 1
  } else {
    // First ever completion, or a day was missed: the streak restarts at 1.
    streak = 1
  }

  const unseenXp = count(current.unseenXp) + (mode === 'calm' ? gained : 0)

  const next = {
    ...current,
    xp,
    completedTotal,
    streak,
    lastCompletedDate: today,
    badges: Array.isArray(current.badges) ? [...current.badges] : [],
    unseenXp,
  }

  // Add each newly earned badge once; keep any earlier or unknown badge ids.
  for (const badge of BADGES) {
    if (badge.earned(next) && !next.badges.includes(badge.id)) {
      next.badges.push(badge.id)
    }
  }

  return next
}

// level = floor(xp / 100) + 1. progress goes from 0 to 1 towards the next level.
export function getLevel(xp) {
  const safeXp = Math.max(0, Number.isFinite(xp) ? xp : 0)
  return {
    level: Math.floor(safeXp / XP_PER_LEVEL) + 1,
    progress: (safeXp % XP_PER_LEVEL) / XP_PER_LEVEL,
  }
}

// The saved streak only changes when a task is completed. When displaying it,
// show 0 if the last completion was before yesterday.
export function getDisplayStreak(stats, now = Date.now()) {
  const savedStreak = count(stats?.streak)
  const last = stats?.lastCompletedDate
  if (!last || savedStreak === 0) return 0
  if (last === dateKey(now) || last === previousDateKey(now)) return savedStreak
  return 0
}

// Badge ids earned by the given stats, in display order.
export function getEarnedBadgeIds(stats) {
  const candidate = {
    xp: count(stats?.xp),
    completedTotal: count(stats?.completedTotal),
    streak: count(stats?.streak),
  }
  return BADGES.filter((badge) => badge.earned(candidate)).map((badge) => badge.id)
}
