import { beforeEach, describe, expect, it, vi } from 'vitest'
import { applyCompletion } from '../game/gameLogic.js'
import * as taskData from './taskData.js'

// Replace Bilal's function so these tests only check when it is called.
vi.mock('../game/gameLogic.js', () => ({
  applyCompletion: vi.fn((stats) => ({ ...stats, xp: stats.xp + 20 })),
}))

beforeEach(() => vi.clearAllMocks())

function withTask(title = 'Read') {
  const task = taskData.createTask(title, undefined, 1)
  return { data: taskData.addTask(taskData.emptyData, task), id: task.id }
}

describe('adding and editing', () => {
  it('trims the title and uses medium priority by default', () => {
    const { data } = withTask('  Read  ')
    expect(data.tasks[0]).toMatchObject({ title: 'Read', priority: 'medium', done: false })
  })

  it('ignores blank tasks', () => {
    expect(withTask('   ').data.tasks).toHaveLength(0)
  })

  it('keeps the old title when the new one is blank', () => {
    const { data, id } = withTask()
    expect(taskData.editTask(data, id, { title: ' ' }).tasks[0].title).toBe('Read')
  })

  it('can change only the priority', () => {
    const { data, id } = withTask()
    const [task] = taskData.editTask(data, id, { priority: 'high' }).tasks
    expect(task).toMatchObject({ title: 'Read', priority: 'high' })
  })
})

describe('completing', () => {
  it('passes the completed task, time and mode to the game logic', () => {
    const { data, id } = withTask()
    const result = taskData.toggleTask(data, id, 99, 'calm')
    expect(applyCompletion).toHaveBeenCalledWith(data.stats, result.tasks[0], 99, 'calm')
    expect(result.tasks[0]).toMatchObject({ done: true, completedAt: 99 })
    expect(result.stats.xp).toBe(20)
  })

  it('pays XP only once when a task is unticked and ticked again', () => {
    const { data, id } = withTask()
    let result = data
    for (let i = 0; i < 3; i++) result = taskData.toggleTask(result, id, 99, 'play')
    expect(result.tasks[0].done).toBe(true)
    expect(result.stats.xp).toBe(20)
  })
})

it('keeps earned XP when a completed task is deleted', () => {
  const { data, id } = withTask()
  const result = taskData.deleteTask(taskData.toggleTask(data, id, 99, 'calm'), id)
  expect(result.tasks).toHaveLength(0)
  expect(result.stats.xp).toBe(20)
})

describe('repairing saved data', () => {
  it.each([null, 'text', 5, [], { tasks: 'no' }, { stats: null }])('handles %j', (saved) => {
    expect(taskData.cleanData(saved)).toEqual(taskData.emptyData)
  })

  it('drops broken tasks and fixes bad fields', () => {
    const result = taskData.cleanData({
      tasks: [null, { id: 'a' }, { id: 'b', title: 'Good', priority: 'urgent' }],
      stats: { xp: 'lots', streak: 2 },
    })
    expect(result.tasks).toHaveLength(1)
    expect(result.tasks[0]).toMatchObject({ title: 'Good', priority: 'medium', done: false })
    expect(result.stats).toMatchObject({ xp: 0, streak: 2 })
  })
})
