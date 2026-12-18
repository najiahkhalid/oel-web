import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MotionGlobalConfig } from 'motion/react'
import { beforeAll, expect, it, vi } from 'vitest'
import App from '../App.jsx'
import CalmView from '../calm/CalmView.jsx'
import { MODE_KEY, ModeProvider } from '../context/ModeContext.jsx'
import { TaskProvider } from '../context/TaskContext.jsx'
import PlayView from './PlayView.jsx'
import { filterTasks } from './filters.js'

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))

beforeAll(() => {
  MotionGlobalConfig.skipAnimations = true // finish every animation at once in tests
})

function renderWithProviders(ui) {
  return render(
    <ModeProvider>
      <TaskProvider>{ui}</TaskProvider>
    </ModeProvider>,
  )
}

function renderPlay() {
  localStorage.setItem(MODE_KEY, JSON.stringify('play'))
  return renderWithProviders(<PlayView />)
}

async function addQuest(user, title, priority = 'Medium') {
  await user.click(screen.getByRole('radio', { name: new RegExp(`^${priority}`) }))
  await user.type(screen.getByLabelText('New quest'), `${title}{Enter}`)
}

// The XP total shown in Bilal's stats panel.
function totalXp() {
  const stats = document.querySelector('[aria-labelledby="stats-heading"]')
  return within(stats).getByText(/^\d+ XP$/).textContent
}

it('completing a high priority quest adds 30 XP and locks its priority', async () => {
  const user = userEvent.setup()
  renderPlay()
  await addQuest(user, 'Finish the report', 'High')
  expect(screen.getByLabelText('New quest').value).toBe('')
  expect(screen.getByText('+30 XP')).toBeTruthy()

  await user.click(screen.getByRole('checkbox', { name: 'Finish the report' }))
  expect(totalXp()).toBe('30 XP')
  expect(screen.getByText('30 XP earned')).toBeTruthy()
  expect(screen.queryByRole('button', { name: /Change priority of Finish the report/ })).toBeNull()
})

it('unticking and re-ticking gives no extra XP', async () => {
  const user = userEvent.setup()
  renderPlay()
  await addQuest(user, 'Stretch', 'Low')
  const box = () => screen.getByRole('checkbox', { name: 'Stretch' })

  await user.click(box())
  await user.click(box())
  await user.click(box())
  expect(totalXp()).toBe('10 XP')
})

it('changes priority, edits and deletes a quest', async () => {
  const user = userEvent.setup()
  renderPlay()
  await addQuest(user, 'Buy milk')

  await user.click(screen.getByRole('button', { name: 'Priority medium. Change priority of Buy milk' }))
  expect(screen.getByRole('button', { name: 'Priority high. Change priority of Buy milk' })).toBeTruthy()
  expect(screen.getByText('+30 XP')).toBeTruthy()

  await user.click(screen.getByRole('button', { name: 'Edit Buy milk' }))
  await user.clear(screen.getByLabelText('Edit quest'))
  await user.type(screen.getByLabelText('Edit quest'), 'Buy bread{Enter}')
  expect(screen.getByText('Buy bread')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Edit Buy bread' })).toBe(document.activeElement)

  await user.click(screen.getByRole('button', { name: 'Delete Buy bread' }))
  await waitFor(() => expect(screen.getByText('Your quest log is empty')).toBeTruthy())
})

it('filters quests and explains an empty filter', async () => {
  const user = userEvent.setup()
  renderPlay()
  await addQuest(user, 'Open task')
  await addQuest(user, 'Closed task')
  await user.click(screen.getByRole('checkbox', { name: 'Closed task' }))

  const filters = screen.getByRole('group', { name: 'Filter quests' })
  await user.click(within(filters).getByRole('button', { name: /Done/ }))
  await waitFor(() => expect(screen.queryByText('Open task')).toBeNull())
  expect(screen.getByText('Closed task')).toBeTruthy()

  await user.click(within(filters).getByRole('button', { name: /Active/ }))
  await waitFor(() => expect(screen.queryByText('Closed task')).toBeNull())
  await user.click(screen.getByRole('checkbox', { name: 'Open task' }))
  await waitFor(() => expect(screen.getByText('No active quests. Everything is cleared, nice work!')).toBeTruthy())
})

it('filterTasks falls back to all for an unknown filter', () => {
  const tasks = [{ done: true }, { done: false }]
  expect(filterTasks(tasks, 'done')).toHaveLength(1)
  expect(filterTasks(tasks, 'active')).toHaveLength(1)
  expect(filterTasks(tasks, 'nonsense')).toHaveLength(2)
})

it('remembers the mode after a refresh and shows the same tasks', async () => {
  const user = userEvent.setup()
  const { unmount } = renderWithProviders(<App />)
  await user.type(screen.getByLabelText('New task'), 'Shared task{Enter}')
  await user.click(screen.getByRole('button', { name: 'Switch to Play mode' }))
  expect(await screen.findByRole('heading', { name: 'Quest board' })).toBeTruthy()
  expect(screen.getByText('Shared task')).toBeTruthy()
  expect(document.documentElement.dataset.mode).toBe('play')
  expect(JSON.parse(localStorage.getItem(MODE_KEY))).toBe('play')

  unmount()
  renderWithProviders(<App />)
  expect(await screen.findByRole('heading', { name: 'Quest board' })).toBeTruthy()
})

it('opens Calm when the saved mode is broken', () => {
  localStorage.setItem(MODE_KEY, '{broken')
  renderWithProviders(<App />)
  expect(screen.getByRole('heading', { name: 'Tasks' })).toBeTruthy()
  expect(document.documentElement.dataset.mode).toBe('calm')
})

it('nudges towards Play after 3 completions in Calm, without switching', async () => {
  const user = userEvent.setup()
  renderWithProviders(<CalmView />)
  for (const title of ['One', 'Two', 'Three']) {
    await user.type(screen.getByLabelText('New task'), `${title}{Enter}`)
  }
  const toggle = screen.getByRole('button', { name: 'Switch to Play mode' })

  await user.click(screen.getByRole('checkbox', { name: 'One' }))
  await user.click(screen.getByRole('checkbox', { name: 'Two' }))
  expect(toggle.dataset.nudge).toBe('false')

  await user.click(screen.getByRole('checkbox', { name: 'Three' }))
  expect(toggle.dataset.nudge).toBe('true')
  expect(document.documentElement.dataset.mode).toBe('calm')
})

it('does not count completions made in Play, and starts again on each visit to Calm', async () => {
  const user = userEvent.setup()
  renderWithProviders(<App />)
  const switchTo = async (name) => {
    await user.click(await screen.findByRole('button', { name: `Switch to ${name} mode` }))
    return screen.findByRole('button', { name: `Switch to ${name === 'Play' ? 'Calm' : 'Play'} mode` })
  }

  await user.type(screen.getByLabelText('New task'), 'Calm task{Enter}')
  await user.click(screen.getByRole('checkbox', { name: 'Calm task' }))

  await switchTo('Play')
  for (const title of ['One', 'Two', 'Three']) {
    await addQuest(user, title)
    await user.click(screen.getByRole('checkbox', { name: title }))
  }

  const toggle = await switchTo('Calm')
  expect(toggle.dataset.nudge).toBe('false')
})
