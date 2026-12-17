import { describe, expect, it } from 'vitest'
import {
  BADGES,
  applyCompletion,
  dateKey,
  getDisplayStreak,
  getEarnedBadgeIds,
  getLevel,
  xpForPriority,
} from './gameLogic.js'

const freshStats = {
  xp: 0,
  completedTotal: 0,
  streak: 0,
  lastCompletedDate: null,
  badges: [],
  unseenXp: 0,
}

const task = (priority = 'medium') => ({ id: 't1', title: 'Read', priority, done: true })

// Local noon avoids any time zone or daylight-saving edge on its own.
const day = (year, month, date) => new Date(year, month - 1, date, 12, 0, 0, 0).getTime()

describe('priority XP', () => {
  it('gives 10 / 20 / 30 XP for low / medium / high', () => {
    expect(xpForPriority('low')).toBe(10)
    expect(xpForPriority('medium')).toBe(20)
    expect(xpForPriority('high')).toBe(30)
  })

  it('gives 30 XP to a completed high priority task', () => {
    const next = applyCompletion(freshStats, task('high'), day(2026, 12, 17), 'play')
    expect(next.xp).toBe(30)
    expect(next.completedTotal).toBe(1)
  })

  it('falls back to medium XP for an unknown priority', () => {
    const next = applyCompletion(freshStats, task('urgent'), day(2026, 12, 17), 'play')
    expect(next.xp).toBe(20)
  })
})

describe('getLevel', () => {
  it.each([
    [0, 1, 0],
    [30, 1, 0.3],
    [99, 1, 0.99],
    [100, 2, 0],
    [250, 3, 0.5],
    [400, 5, 0],
  ])('turns %i XP into level %i with progress %f', (xp, level, progress) => {
    expect(getLevel(xp)).toEqual({ level, progress })
  })

  it('handles missing or negative XP safely', () => {
    expect(getLevel(-50)).toEqual({ level: 1, progress: 0 })
    expect(getLevel(undefined)).toEqual({ level: 1, progress: 0 })
    expect(getLevel(Number.NaN)).toEqual({ level: 1, progress: 0 })
  })
})

describe('unseen XP', () => {
  it('adds XP to unseenXp in Calm mode', () => {
    const next = applyCompletion(freshStats, task('high'), day(2026, 12, 17), 'calm')
    expect(next).toMatchObject({ xp: 30, unseenXp: 30 })
  })

  it('does not add to unseenXp in Play mode', () => {
    const next = applyCompletion(freshStats, task('high'), day(2026, 12, 17), 'play')
    expect(next).toMatchObject({ xp: 30, unseenXp: 0 })
  })

  it('keeps earlier unseen XP when more is earned in Calm', () => {
    const first = applyCompletion(freshStats, task('medium'), day(2026, 12, 17), 'calm')
    const second = applyCompletion(first, task('low'), day(2026, 12, 17), 'calm')
    expect(second.xp).toBe(30)
    expect(second.unseenXp).toBe(30)
  })
})

describe('streaks', () => {
  it('starts at 1 on the first completion', () => {
    const next = applyCompletion(freshStats, task(), day(2026, 12, 17), 'play')
    expect(next.streak).toBe(1)
    expect(next.lastCompletedDate).toBe('2026-12-17')
  })

  it('keeps the streak the same for two tasks on one day', () => {
    const first = applyCompletion(freshStats, task(), day(2026, 12, 17), 'play')
    const second = applyCompletion(first, task(), day(2026, 12, 17), 'play')
    expect(second.streak).toBe(1)
    expect(second.xp).toBe(40)
  })

  it('adds 1 when the next day has a completion', () => {
    const first = applyCompletion(freshStats, task(), day(2026, 12, 17), 'play')
    const second = applyCompletion(first, task(), day(2026, 12, 18), 'play')
    expect(second.streak).toBe(2)
  })

  it('restarts at 1 after a missed day', () => {
    const first = applyCompletion(freshStats, task(), day(2026, 12, 17), 'play')
    const second = applyCompletion(first, task(), day(2026, 12, 19), 'play')
    expect(second.streak).toBe(1)
  })

  it('continues across month and year boundaries', () => {
    const first = applyCompletion(freshStats, task(), day(2026, 12, 31), 'play')
    const second = applyCompletion(first, task(), day(2027, 1, 1), 'play')
    expect(second.streak).toBe(2)
    expect(second.lastCompletedDate).toBe('2027-01-01')
  })

  it('uses the local calendar date, not UTC', () => {
    // 00:30 local time: in Pakistan this is still the previous day in UTC.
    const justAfterMidnight = new Date(2026, 11, 17, 0, 30).getTime()
    expect(dateKey(justAfterMidnight)).toBe('2026-12-17')
    const next = applyCompletion(freshStats, task(), justAfterMidnight, 'play')
    expect(next.lastCompletedDate).toBe('2026-12-17')
  })

  it('shows the saved streak today and yesterday, but 0 after a missed day', () => {
    const completed = applyCompletion(freshStats, task(), day(2026, 12, 17), 'play')
    expect(getDisplayStreak(completed, day(2026, 12, 17))).toBe(1)
    expect(getDisplayStreak(completed, day(2026, 12, 18))).toBe(1)
    expect(getDisplayStreak(completed, day(2026, 12, 19))).toBe(0)
  })

  it('shows 0 when nothing has been completed', () => {
    expect(getDisplayStreak(freshStats, day(2026, 12, 17))).toBe(0)
    expect(getDisplayStreak(undefined, day(2026, 12, 17))).toBe(0)
  })
})

describe('badges', () => {
  it('defines exactly the four agreed badges', () => {
    expect(BADGES.map((badge) => badge.label)).toEqual([
      'First Task',
      '10 Tasks',
      '3-Day Streak',
      'Level 5',
    ])
  })

  it('earns First Task on the first completion', () => {
    const next = applyCompletion(freshStats, task(), day(2026, 12, 17), 'play')
    expect(next.badges).toEqual(['first-task'])
  })

  it('earns 10 Tasks when the tenth task is completed', () => {
    let stats = freshStats
    for (let i = 0; i < 9; i++) {
      stats = applyCompletion(stats, task('low'), day(2026, 12, 17), 'play')
    }
    expect(stats.badges).not.toContain('ten-tasks')
    const tenth = applyCompletion(stats, task('low'), day(2026, 12, 17), 'play')
    expect(tenth.badges).toContain('ten-tasks')
    expect(tenth.completedTotal).toBe(10)
  })

  it('earns 3-Day Streak on the third day in a row', () => {
    let stats = freshStats
    for (const date of [15, 16, 17]) {
      stats = applyCompletion(stats, task(), day(2026, 12, date), 'play')
    }
    expect(stats.streak).toBe(3)
    expect(stats.badges).toContain('three-day-streak')
  })

  it('earns Level 5 when XP reaches 400', () => {
    let stats = freshStats
    for (let i = 0; i < 13; i++) {
      stats = applyCompletion(stats, task('high'), day(2026, 12, 17), 'play')
    }
    expect(stats.xp).toBe(390)
    expect(stats.badges).not.toContain('level-five')
    const next = applyCompletion(stats, task('low'), day(2026, 12, 17), 'play')
    expect(next.xp).toBe(400)
    expect(getLevel(next.xp).level).toBe(5)
    expect(next.badges).toContain('level-five')
  })

  it('never adds the same badge twice', () => {
    let stats = freshStats
    // Day 1: 10 high tasks -> First Task, 10 Tasks (300 XP).
    for (let i = 0; i < 10; i++) {
      stats = applyCompletion(stats, task('high'), day(2026, 12, 17), 'play')
    }
    // Day 2: 4 high tasks -> 420 XP -> Level 5.
    for (let i = 0; i < 4; i++) {
      stats = applyCompletion(stats, task('high'), day(2026, 12, 18), 'play')
    }
    // Day 3: one task -> 3-Day Streak, then extra completions on the same day.
    for (let i = 0; i < 5; i++) {
      stats = applyCompletion(stats, task(), day(2026, 12, 19), 'play')
    }
    for (const badge of BADGES) {
      expect(stats.badges.filter((id) => id === badge.id)).toHaveLength(1)
    }
    expect(stats.badges).toHaveLength(BADGES.length)
  })

  it('keeps existing badges from saved data', () => {
    const saved = { ...freshStats, badges: ['first-task'] }
    const next = applyCompletion(saved, task(), day(2026, 12, 17), 'play')
    expect(next.badges).toEqual(['first-task'])
  })

  it('reports earned badge ids for display without changing state', () => {
    expect(getEarnedBadgeIds(freshStats)).toEqual([])
    expect(
      getEarnedBadgeIds({ xp: 400, completedTotal: 10, streak: 3 }),
    ).toEqual(['first-task', 'ten-tasks', 'three-day-streak', 'level-five'])
  })
})

describe('purity', () => {
  it('returns a new stats object and never changes the input', () => {
    const before = {
      ...freshStats,
      badges: ['first-task'],
    }
    const snapshot = structuredClone(before)
    const next = applyCompletion(before, task('high'), day(2026, 12, 17), 'calm')

    expect(next).not.toBe(before)
    expect(next.badges).not.toBe(before.badges)
    expect(before).toEqual(snapshot)
    expect(next).toMatchObject({
      xp: 30,
      completedTotal: 1,
      streak: 1,
      lastCompletedDate: '2026-12-17',
      unseenXp: 30,
    })
  })

  it('does not share the badges array with the input', () => {
    const before = { ...freshStats, badges: ['first-task'] }
    const next = applyCompletion(before, task(), day(2026, 12, 17), 'play')
    next.badges.push('ten-tasks')
    expect(before.badges).toEqual(['first-task'])
  })
})
