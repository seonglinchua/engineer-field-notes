import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { routes } from '../src/app/router'
import { domains } from '../src/content/curriculum/domains'
import { lessons } from '../src/content/lessons'
import { localDate, selectMission, selectPreparation, selectWeekSubjects } from '../src/features/dashboard/dashboardSelectors'

const key = 'engineer-field-notes.preparation-start'

function renderDashboard() {
  return render(<RouterProvider router={createMemoryRouter(routes)} />)
}

beforeEach(() => localStorage.clear())
afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

it('renders all six sections without implying progress, mastery, or an active week', () => {
  renderDashboard()
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent))
    .toEqual(['Preparation overview', 'Today’s learning mission', 'Learning progress',
      'Engineering mastery', 'Sixteen-week roadmap', 'Interview readiness'])
  expect(screen.getByText(/Set a preparation start date/)).toBeVisible()
  expect(screen.queryByText('Current roadmap week')).toBeNull()
  expect(screen.getAllByText('Not tracked')).toHaveLength(2)
  expect(screen.getAllByText('0', { exact: true })).toHaveLength(2)
  expect(screen.getByRole('progressbar', { name: 'Overall lesson progress' })).toHaveAttribute('value', '0')
  expect(screen.getByRole('progressbar', { name: 'Overall lesson progress' })).toHaveAttribute('max', String(lessons.length))
  const mastery = within(screen.getByRole('region', { name: 'Engineering mastery' }))
  for (const domain of domains) {
    expect(mastery.getByRole('link', { name: domain.title })).toHaveAttribute('href', `/learn/domains/${domain.id}`)
  }
  expect(mastery.getAllByText('Not assessed')).toHaveLength(8)
  expect(within(screen.getByRole('region', { name: 'Interview readiness' })).getAllByText('Not assessed'))
    .toHaveLength(6)
})

it('opens the published lesson and navigates to the full roadmap', async () => {
  renderDashboard()
  const action = screen.getByRole('link', { name: 'Open lesson' })
  expect(action).toHaveAttribute('href', '/learn/subjects/programming/lessons/value-types-vs-reference-types')
  fireEvent.click(action)
  expect(await screen.findByRole('heading', { level: 1, name: 'Value Types vs Reference Types in C#' })).toBeVisible()
  fireEvent.click(screen.getByRole('link', { name: 'Dashboard' }))
  fireEvent.click(await screen.findByRole('link', { name: 'View the full roadmap' }))
  expect(await screen.findByRole('heading', { level: 1, name: '16-week interview roadmap' })).toBeVisible()
})

it('configures and persists the start date and resolves the current week from curriculum data', () => {
  const view = renderDashboard()
  const today = localDate(new Date())
  fireEvent.change(screen.getByLabelText('Preparation start date'), { target: { value: today } })
  fireEvent.click(screen.getByRole('button', { name: 'Save start date' }))
  expect(screen.getByRole('status')).toHaveTextContent('Preparation start date saved.')
  expect(localStorage.getItem(key)).toBe(today)
  view.unmount()
  renderDashboard()
  expect(screen.getByText('Week 1', { exact: true })).toBeVisible()
  const week = within(screen.getByRole('region', { name: 'Sixteen-week roadmap' }))
  expect(week.getByRole('heading', { name: 'Week 1 — OOP and C# Fundamentals' })).toBeVisible()
  expect(week.getByRole('link', { name: 'Programming Fundamentals' })).toBeVisible()
  expect(week.getByText(/Trace control flow/)).toBeVisible()
  expect(week.getByRole('link', { name: /Week 2/ })).toHaveAttribute('href', '/learn/roadmap#week-2')
})

it('handles blocked storage and keeps the selected date for the current visit', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('unavailable') })
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('unavailable') })
  renderDashboard()
  expect(screen.getByText(/Set a preparation start date/)).toBeVisible()
  fireEvent.change(screen.getByLabelText('Preparation start date'), { target: { value: localDate(new Date()) } })
  fireEvent.click(screen.getByRole('button', { name: 'Save start date' }))
  expect(screen.getByRole('status')).toHaveTextContent('Start date applied for this visit.')
  expect(screen.getByText('Week 1', { exact: true })).toBeVisible()
})

it('handles malformed dates, future starts, final-week boundaries, and completed schedules', () => {
  expect(selectPreparation('2026-02-30', '2026-03-01')).toBeUndefined()
  expect(selectPreparation('2026-01-05', '2026-01-04')).toMatchObject({ phase: 'scheduled', upcoming: { number: 1 } })
  expect(selectPreparation('2026-01-05', '2026-01-12')).toMatchObject({ phase: 'active', current: { number: 2 } })
  expect(selectPreparation('2026-01-05', '2026-04-26')).toMatchObject({ current: { number: 16 }, endDate: '2026-04-26' })
  expect(selectPreparation('2026-01-05', '2026-04-27')).toMatchObject({ phase: 'elapsed', current: undefined })
})

it('selects a published week lesson first and handles drafts, orphan lessons, and missing subjects', () => {
  const first = lessons[0]
  const second = { ...first, id: 'second', subjectId: 'oop' }
  const draft = { ...first, id: 'draft', status: 'draft' } as const
  const orphan = { ...first, id: 'orphan', subjectId: 'unknown' }
  expect(selectMission(['oop'], [draft, first, second])?.lesson).toEqual(second)
  expect(selectMission(['unknown'], [orphan, draft, first])?.lesson).toEqual(first)
  expect(selectMission([], [draft, orphan])).toBeUndefined()
  expect(selectWeekSubjects(['unknown', 'oop']).map(({ id }) => id)).toEqual(['oop'])
})

it('refreshes the active week and its published recommendation on a new day', () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  try {
    vi.setSystemTime(new Date(2026, 0, 11, 12))
    localStorage.setItem(key, '2026-01-05')
    renderDashboard()
    expect(screen.getByText('Week 1', { exact: true })).toBeVisible()
    expect(screen.queryByText(/No published lesson matches/)).toBeNull()

    vi.setSystemTime(new Date(2026, 0, 12, 12))
    fireEvent.focus(window)
    expect(screen.getByText('Week 2', { exact: true })).toBeVisible()
    expect(screen.queryByText(/No published lesson matches/)).toBeNull()
    expect(screen.getByRole('heading', { name: 'Deferred LINQ Execution and Materialization' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Open lesson' })).toBeVisible()
  } finally {
    vi.useRealTimers()
  }
})
