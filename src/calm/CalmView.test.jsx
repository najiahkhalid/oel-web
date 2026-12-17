import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { ModeProvider } from '../context/ModeContext.jsx'
import { TaskProvider } from '../context/TaskContext.jsx'
import CalmView from './CalmView.jsx'

function renderApp() {
  return render(
    <ModeProvider>
      <TaskProvider>
        <CalmView />
      </TaskProvider>
    </ModeProvider>,
  )
}

async function addTask(user, title) {
  await user.type(screen.getByLabelText('New task'), `${title}{Enter}`)
}

it('adds, completes and deletes a task', async () => {
  const user = userEvent.setup()
  renderApp()
  await addTask(user, 'Buy milk')
  expect(screen.getByText('1 left')).toBeTruthy()
  expect(screen.getByLabelText('New task').value).toBe('')

  await user.click(screen.getByRole('checkbox', { name: 'Buy milk' }))
  expect(screen.getByText('All done')).toBeTruthy()

  await user.click(screen.getByRole('button', { name: 'Delete Buy milk' }))
  expect(screen.getByText('Start with one small thing.')).toBeTruthy()
})

it('saves an edit with Enter and cancels it with Escape', async () => {
  const user = userEvent.setup()
  renderApp()
  await addTask(user, 'Buy milk')

  await user.click(screen.getByText('Buy milk'))
  await user.clear(screen.getByLabelText('Edit task'))
  await user.type(screen.getByLabelText('Edit task'), 'Buy bread{Enter}')
  expect(screen.getByText('Buy bread')).toBe(document.activeElement)

  await user.click(screen.getByText('Buy bread'))
  await user.type(screen.getByLabelText('Edit task'), ' and eggs{Escape}')
  expect(screen.getByText('Buy bread')).toBeTruthy()
})

it('keeps tasks after a refresh', async () => {
  const user = userEvent.setup()
  const { unmount } = renderApp()
  await addTask(user, 'Buy milk')
  unmount()
  renderApp()
  expect(screen.getByText('Buy milk')).toBeTruthy()
})

it('still opens when the saved data is broken', () => {
  localStorage.setItem('oel-web.tasks', '{broken')
  renderApp()
  expect(screen.getByText('Start with one small thing.')).toBeTruthy()
})

it('shows tasks added in another tab', () => {
  renderApp()
  const newValue = JSON.stringify({ tasks: [{ id: 'x', title: 'From tab two' }] })
  act(() => {
    window.dispatchEvent(new StorageEvent('storage', { key: 'oel-web.tasks', newValue }))
  })
  expect(screen.getByText('From tab two')).toBeTruthy()
})
