import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { routes } from '../src/app/router'
import { lessons } from '../src/content/lessons'
import { lessonProgressPrefix, readLearningCounts, saveLessonProgress } from '../src/lib/lessonProgress'

const lesson = lessons[0]
const key = `${lessonProgressPrefix}${lesson.id}:${lesson.version}`

beforeEach(() => localStorage.clear())
afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

it('preserves first-open and completion timestamps and counts each subject and lesson once', () => {
  const first = new Date('2026-11-28T00:00:00Z')
  const end = new Date('2026-11-28T01:00:00Z')
  const second = { ...lesson, id: 'another-lesson' }
  expect(readLearningCounts(lessons)).toEqual({ subjectsStarted: 0, lessonsCompleted: 0 })
  saveLessonProgress(lesson, false, first)
  saveLessonProgress(lesson, false, end)
  saveLessonProgress(lesson, true, end)
  saveLessonProgress(lesson, true, new Date('2026-11-28T02:00:00Z'))
  saveLessonProgress(second, false, first)
  expect(JSON.parse(localStorage.getItem(key)!)).toEqual({
    firstOpenedAt: first.toISOString(), completedAt: end.toISOString(),
  })
  expect(readLearningCounts([lesson, second])).toEqual({ subjectsStarted: 1, lessonsCompleted: 1 })
  expect(readLearningCounts([{ ...lesson, version: lesson.version + 1 }]))
    .toEqual({ subjectsStarted: 0, lessonsCompleted: 0 })
})

it('records an explicit completion and restores it after remounting the lesson', async () => {
  const path = `/learn/subjects/${lesson.subjectId}/lessons/${lesson.id}`
  function open() {
    return render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
  }
  const view = open()
  const region = within(screen.getByRole('region', { name: 'Lesson progress' }))
  expect(readLearningCounts(lessons)).toEqual({ subjectsStarted: 1, lessonsCompleted: 0 })
  expect(region.getByRole('status')).toHaveTextContent('Lesson started.')
  const button = region.getByRole('button', { name: 'Mark complete' })
  button.focus()
  fireEvent.click(button)
  expect(region.getByRole('status')).toHaveTextContent('Lesson completed.')
  expect(region.getByRole('status')).toHaveFocus()
  view.unmount()

  open()
  const restored = within(screen.getByRole('region', { name: 'Lesson progress' }))
  expect(restored.getByRole('status')).toHaveTextContent('Lesson completed.')
  expect(restored.queryByRole('button', { name: 'Mark complete' })).toBeNull()
  fireEvent.click(screen.getByRole('link', { name: 'Back to subject' }))
  const cards = within(await screen.findByRole('region', { name: 'Lessons' }))
  expect(cards.getByText('Completed', { exact: true })).toBeVisible()
  expect(cards.getByText('Not started', { exact: true })).toBeVisible()
  fireEvent.click(screen.getByRole('link', { name: 'Dashboard' }))
  const metrics = within(await screen.findByRole('region', { name: 'Learning progress' }))
  expect(metrics.getAllByText('1', { exact: true })).toHaveLength(2)
  expect(metrics.getAllByText('Not tracked')).toHaveLength(2)
})

it('reports corrupt or inaccessible records as unavailable and preserves corrupt data', () => {
  localStorage.setItem(key, '{')
  expect(saveLessonProgress(lesson, true)).toBeUndefined()
  expect(readLearningCounts(lessons)).toBeUndefined()
  expect(localStorage.getItem(key)).toBe('{')
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Unavailable') })
  expect(readLearningCounts(lessons)).toBeUndefined()
})

it('keeps the completion action available when a write fails', () => {
  const path = `/learn/subjects/${lesson.subjectId}/lessons/${lesson.id}`
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
  const region = within(screen.getByRole('region', { name: 'Lesson progress' }))
  const button = region.getByRole('button', { name: 'Mark complete' })
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Full') })
  fireEvent.click(button)
  expect(region.getByRole('status')).toHaveTextContent(/could not be saved/)
  expect(button).toBeEnabled()
  expect(readLearningCounts(lessons)?.lessonsCompleted).toBe(0)
})

it('moves between published lessons and keeps their completion records independent', async () => {
  const path = `/learn/subjects/${lesson.subjectId}/lessons/${lesson.id}`
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
  fireEvent.click(screen.getByRole('button', { name: 'Mark complete' }))
  fireEvent.click(screen.getByRole('link', { name: /Next lesson.*Encapsulation/ }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Encapsulation and Invariants in C#' })).toBeVisible()
  expect(screen.getByRole('button', { name: 'Mark complete' })).toBeEnabled()
  expect(readLearningCounts(lessons)).toEqual({ subjectsStarted: 1, lessonsCompleted: 1 })
  fireEvent.click(screen.getByRole('button', { name: 'Mark complete' }))
  fireEvent.click(screen.getByRole('link', { name: /Previous lesson.*Value Types/ }))
  expect(await screen.findByRole('heading', { level: 1, name: lesson.title })).toBeVisible()
  expect(within(screen.getByRole('region', { name: 'Lesson progress' })).getByRole('status'))
    .toHaveTextContent('Lesson completed.')
  expect(readLearningCounts(lessons)).toEqual({ subjectsStarted: 1, lessonsCompleted: 2 })
})
