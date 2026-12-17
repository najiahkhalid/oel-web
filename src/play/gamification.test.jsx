import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import confetti from 'canvas-confetti'
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { TaskContext } from '../context/useTasks.js'
import { dateKey } from '../game/gameLogic.js'
import BadgeShelf from './BadgeShelf.jsx'
import Celebration from './Celebration.jsx'
import QuietXpSummary from './QuietXpSummary.jsx'
import StatsPanel from './StatsPanel.jsx'

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))

const originalMatchMedia = window.matchMedia

const baseStats = {
  xp: 0,
  completedTotal: 0,
  streak: 0,
  lastCompletedDate: null,
  badges: [],
  unseenXp: 0,
}

function makeValue(overrides = {}) {
  return {
    stats: { ...baseStats, ...overrides },
    clearUnseenXp: vi.fn(),
  }
}

function renderWithTasks(ui, value) {
  return render(<TaskContext value={value}>{ui}</TaskContext>)
}

beforeEach(() => {
  vi.mocked(confetti).mockClear()
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
})

afterAll(() => {
  window.matchMedia = originalMatchMedia
})

describe('StatsPanel', () => {
  it('shows the level, XP bar and streak from the stats', () => {
    const value = makeValue({
      xp: 130,
      completedTotal: 3,
      streak: 2,
      lastCompletedDate: dateKey(Date.now()),
    })
    renderWithTasks(<StatsPanel />, value)

    expect(screen.getByRole('heading', { name: 'Level 2' })).toBeTruthy()
    expect(screen.getByText('130 XP')).toBeTruthy()
    expect(screen.getByText('70 XP to level 3')).toBeTruthy()

    const bar = screen.getByRole('progressbar', { name: 'Progress to next level' })
    expect(bar.getAttribute('aria-valuenow')).toBe('30')
    expect(bar.getAttribute('aria-valuetext')).toBe('30% to level 3')

    const streakCard = screen.getByText('Streak').closest('div')
    expect(within(streakCard).getByText((_, el) => el?.tagName === 'DD' && el.textContent.trim() === '2 days')).toBeTruthy()
  })

  it('starts at level 1 with an empty bar', () => {
    renderWithTasks(<StatsPanel />, makeValue())

    expect(screen.getByRole('heading', { name: 'Level 1' })).toBeTruthy()
    expect(screen.getByText('0 XP')).toBeTruthy()
    expect(screen.getByText('100 XP to level 2')).toBeTruthy()
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('0')
  })

  it('shows 0 days when the last completion is older than yesterday', () => {
    renderWithTasks(<StatsPanel />, makeValue({ streak: 5, lastCompletedDate: '2024-01-01' }))

    const streakCard = screen.getByText('Streak').closest('div')
    expect(within(streakCard).getByText((_, el) => el?.tagName === 'DD' && el.textContent.trim() === '0 days')).toBeTruthy()
  })
})

describe('BadgeShelf', () => {
  it('shows all four badges as locked when none are earned', () => {
    const { container } = renderWithTasks(<BadgeShelf />, makeValue())

    expect(screen.getByText('0 of 4 earned')).toBeTruthy()
    expect(container.querySelectorAll('li')).toHaveLength(4)
    expect(screen.getAllByText('Locked')).toHaveLength(4)
    expect(screen.queryByText('Earned')).toBeNull()
    for (const label of ['First Task', '10 Tasks', '3-Day Streak', 'Level 5']) {
      expect(screen.getByRole('heading', { name: label })).toBeTruthy()
    }
  })

  it('marks earned badges and leaves the rest locked', () => {
    const value = makeValue({ badges: ['first-task', 'three-day-streak'] })
    const { container } = renderWithTasks(<BadgeShelf />, value)

    expect(screen.getByText('2 of 4 earned')).toBeTruthy()
    expect(screen.getAllByText('Earned')).toHaveLength(2)
    expect(screen.getAllByText('Locked')).toHaveLength(2)
    expect(container.querySelectorAll('li[data-earned="true"]')).toHaveLength(2)
    expect(container.querySelectorAll('li[data-earned="false"]')).toHaveLength(2)
  })

  it('does not crash if badges are missing from saved data', () => {
    renderWithTasks(<BadgeShelf />, makeValue({ badges: undefined }))
    expect(screen.getByText('0 of 4 earned')).toBeTruthy()
  })
})

describe('QuietXpSummary', () => {
  it('shows unseen XP, clears it once, and keeps the message visible', async () => {
    const user = userEvent.setup()
    const clearUnseenXp = vi.fn()
    const value = { ...makeValue({ unseenXp: 40 }), clearUnseenXp }
    const { rerender } = renderWithTasks(<QuietXpSummary />, value)

    expect(screen.getByText('You earned 40 XP while you were focused')).toBeTruthy()
    expect(clearUnseenXp).toHaveBeenCalledTimes(1)

    // Clearing unseenXp must not make the message disappear immediately.
    rerender(
      <TaskContext value={{ ...makeValue({ unseenXp: 0 }), clearUnseenXp }}>
        <QuietXpSummary />
      </TaskContext>,
    )
    expect(screen.getByText('You earned 40 XP while you were focused')).toBeTruthy()
    expect(clearUnseenXp).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Dismiss quiet XP message' }))
    expect(screen.queryByText('You earned 40 XP while you were focused')).toBeNull()
  })

  it('renders nothing when there is no unseen XP', () => {
    const value = makeValue({ unseenXp: 0 })
    const { container } = renderWithTasks(<QuietXpSummary />, value)
    expect(container.innerHTML).toBe('')
    expect(value.clearUnseenXp).not.toHaveBeenCalled()
  })
})

describe('Celebration', () => {
  it('does not fire on mount, then celebrates each completion', () => {
    const value = makeValue({ completedTotal: 0 })
    const { rerender } = renderWithTasks(<Celebration />, value)
    expect(confetti).not.toHaveBeenCalled()

    rerender(
      <TaskContext value={makeValue({ completedTotal: 1 })}>
        <Celebration />
      </TaskContext>,
    )
    expect(confetti).toHaveBeenCalledTimes(3)

    // Re-rendering with the same total does not celebrate again.
    rerender(
      <TaskContext value={makeValue({ completedTotal: 1 })}>
        <Celebration />
      </TaskContext>,
    )
    expect(confetti).toHaveBeenCalledTimes(3)

    rerender(
      <TaskContext value={makeValue({ completedTotal: 2 })}>
        <Celebration />
      </TaskContext>,
    )
    expect(confetti).toHaveBeenCalledTimes(6)
  })

  it('skips confetti when the user prefers reduced motion', () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true })
    const { rerender } = renderWithTasks(<Celebration />, makeValue({ completedTotal: 0 }))

    rerender(
      <TaskContext value={makeValue({ completedTotal: 1 })}>
        <Celebration />
      </TaskContext>,
    )
    expect(confetti).not.toHaveBeenCalled()
  })
})
