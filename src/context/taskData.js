import { applyCompletion } from '../game/gameLogic.js'

// The rules for tasks, kept as plain functions so they can be tested without React.

const PRIORITIES = ['low', 'medium', 'high']
export const DEFAULT_PRIORITY = 'medium'
export const MAX_TITLE_LENGTH = 200

export const emptyStats = {
  xp: 0,
  completedTotal: 0,
  streak: 0,
  lastCompletedDate: null,
  badges: [],
  unseenXp: 0,
}

export const emptyData = { tasks: [], stats: emptyStats }

function cleanTitle(title) {
  return typeof title === 'string' ? title.trim().slice(0, MAX_TITLE_LENGTH) : ''
}

function cleanPriority(priority) {
  return PRIORITIES.includes(priority) ? priority : DEFAULT_PRIORITY
}

// Not crypto.randomUUID: it is missing when a phone opens the dev server over plain http.
function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

export function createTask(title, priority, now) {
  return {
    id: createId(),
    title: cleanTitle(title),
    done: false,
    priority: cleanPriority(priority),
    createdAt: now,
    completedAt: null,
    xpAwarded: false,
  }
}

export function addTask(data, task) {
  if (!task.title) return data
  return { ...data, tasks: [...data.tasks, task] }
}

// Only the title and priority can be edited. A blank title keeps the old one.
export function editTask(data, id, changes) {
  return {
    ...data,
    tasks: data.tasks.map((task) =>
      task.id === id
        ? {
            ...task,
            title: cleanTitle(changes.title) || task.title,
            priority: cleanPriority(changes.priority ?? task.priority),
          }
        : task,
    ),
  }
}

// XP is paid the first time a task is completed, never again after unticking.
export function toggleTask(data, id, now, mode) {
  const task = data.tasks.find((item) => item.id === id)
  if (!task) return data

  const done = !task.done
  const earnsXp = done && !task.xpAwarded
  const updated = {
    ...task,
    done,
    completedAt: done ? now : null,
    xpAwarded: task.xpAwarded || done,
  }

  return {
    tasks: data.tasks.map((item) => (item.id === id ? updated : item)),
    stats: earnsXp ? applyCompletion(data.stats, updated, now, mode) : data.stats,
  }
}

export function deleteTask(data, id) {
  return { ...data, tasks: data.tasks.filter((task) => task.id !== id) }
}

export function clearUnseenXp(data) {
  if (data.stats.unseenXp === 0) return data
  return { ...data, stats: { ...data.stats, unseenXp: 0 } }
}

// Saved data can be old or edited by hand, so repair it instead of trusting it.
export function cleanData(saved) {
  const tasks = Array.isArray(saved?.tasks) ? saved.tasks : []
  const stats = saved?.stats ?? {}
  const count = (value) => (Number.isFinite(value) && value >= 0 ? value : 0)

  return {
    tasks: tasks
      .filter((task) => typeof task?.id === 'string' && cleanTitle(task.title))
      .map((task) => ({
        id: task.id,
        title: cleanTitle(task.title),
        done: task.done === true,
        priority: cleanPriority(task.priority),
        createdAt: count(task.createdAt),
        completedAt: Number.isFinite(task.completedAt) ? task.completedAt : null,
        xpAwarded: task.xpAwarded === true || task.done === true,
      })),
    stats: {
      xp: count(stats.xp),
      completedTotal: count(stats.completedTotal),
      streak: count(stats.streak),
      lastCompletedDate: stats.lastCompletedDate ?? null,
      badges: Array.isArray(stats.badges) ? stats.badges : [],
      unseenXp: count(stats.unseenXp),
    },
  }
}
