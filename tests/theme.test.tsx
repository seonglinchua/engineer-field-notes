import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { AppLayout } from '../src/components/layout/AppLayout'

const key = 'engineer-field-notes.theme'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  localStorage.removeItem(key)
  delete document.documentElement.dataset.theme
})

function renderLayout() {
  return render(<MemoryRouter><AppLayout>Preview</AppLayout></MemoryRouter>)
}

it('starts from the system setting and persists an explicit override', () => {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })))
  const view = renderLayout()
  const toggle = screen.getByRole('button', { name: 'Switch to light mode' })
  expect(document.documentElement.dataset.theme).toBe('dark')
  fireEvent.click(toggle)
  expect(toggle).toHaveAccessibleName('Switch to dark mode')
  expect(localStorage.getItem(key)).toBe('light')
  view.unmount()
  renderLayout()
  expect(document.documentElement.dataset.theme).toBe('light')
  expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toBeVisible()
})

it('still switches themes when browser storage is blocked', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Blocked') })
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Blocked') })
  renderLayout()
  fireEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }))
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(screen.getByRole('button', { name: 'Switch to light mode' })).toBeVisible()
})
