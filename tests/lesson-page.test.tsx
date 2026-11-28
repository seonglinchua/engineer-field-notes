import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { expect, it, vi } from 'vitest'
import { routes } from '../src/app/router'

const lessonTitle = 'Value Types vs Reference Types in C#'
const subjectPath = '/learn/subjects/programming'
const lessonPath = `${subjectPath}/lessons/value-types-vs-reference-types`

function open(path = lessonPath) {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
}

it('opens the published lesson from its subject and renders every section', async () => {
  open(subjectPath)
  fireEvent.click(screen.getByRole('link', { name: `Open lesson ${lessonTitle}` }))
  expect(await screen.findByRole('heading', { level: 1, name: lessonTitle })).toBeVisible()
  expect(screen.getByText('Foundational · 45–60 minutes')).toBeVisible()
  const contents = within(screen.getByRole('navigation', { name: 'On this page' }))
  const entries = contents.getAllByRole('link')
  expect(entries).toHaveLength(13)
  for (const entry of entries) {
    const heading = screen.getByRole('heading', { level: 2, name: entry.textContent ?? '' })
    expect(entry.getAttribute('href')?.endsWith(`#${heading.id}`)).toBe(true)
  }
  const illustration = within(screen.getByRole('figure', { name: 'What gets copied?' }))
  expect(illustration.getByRole('img', { name: /pointing to the same Counter A/ })).toBeVisible()
  expect(screen.getByText('Value copying')).toBeVisible()
  expect(screen.getByText('Parameter passing')).toBeVisible()
  expect(screen.getByRole('link', { name: 'Back to subject' })).toHaveAttribute('href', subjectPath)
})

it('focuses the section heading when opening a lesson deep link', async () => {
  open(`${lessonPath}#diagrams`)
  const heading = screen.getByRole('heading', { name: 'Visual explanation' })
  await waitFor(() => expect(heading).toHaveFocus())
})

it('copies the selected snippet and reports success or failure', async () => {
  open()
  const descriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
  const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('denied'))
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
  try {
    const button = screen.getByRole('button', { name: 'Copy code for Integer assignment' })
    fireEvent.click(button)
    expect(await screen.findByText('Code copied.')).toBeVisible()
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('int original = 10;'))
    fireEvent.click(button)
    expect(await screen.findByText(/Copy unavailable/)).toBeVisible()
  } finally {
    if (descriptor) Object.defineProperty(navigator, 'clipboard', descriptor)
    else Reflect.deleteProperty(navigator, 'clipboard')
  }
})

it('validates a submitted answer and clears feedback for a new attempt', () => {
  open()
  const question = within(screen.getByRole('group', { name: /A struct containing a List field/ }))
  const button = question.getByRole('button', { name: 'Check answer' })
  expect(button).toBeDisabled()
  expect(screen.queryByText(/The field value is itself a reference/)).toBeNull()

  fireEvent.click(question.getByRole('radio', { name: 'A deep clone' }))
  expect(screen.queryByText('Incorrect.')).toBeNull()
  fireEvent.click(button)
  expect(screen.getByText('Incorrect.')).toBeVisible()
  expect(screen.getByText(/Correct answer: A reference to the same list/)).toBeVisible()

  fireEvent.click(question.getByRole('radio', { name: 'A reference to the same list' }))
  expect(screen.queryByText('Incorrect.')).toBeNull()
  fireEvent.click(button)
  expect(screen.getByText('Correct.')).toBeVisible()
})

it('hides the reference solution until the learner reveals it', () => {
  open()
  expect(screen.queryByText(/The output is Audit: 98/)).toBeNull()
  const toggle = screen.getByRole('button', { name: 'Reveal reference solution' })
  fireEvent.click(toggle)
  expect(toggle).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByText(/The output is Audit: 98/)).toBeVisible()
  fireEvent.click(toggle)
  expect(screen.queryByText(/The output is Audit: 98/)).toBeNull()
})

it.each([
  [`${subjectPath}/lessons/missing`, 'Back to subject'],
  ['/learn/subjects/oop/lessons/value-types-vs-reference-types', 'Back to subject'],
  ['/learn/subjects/missing/lessons/value-types-vs-reference-types', 'Browse the curriculum'],
])('shows a recovery link for %s', (path, link) => {
  open(path)
  expect(screen.getByRole('heading', { name: 'Lesson unavailable' })).toBeVisible()
  expect(screen.getByRole('link', { name: link })).toBeVisible()
  expect(screen.queryByRole('heading', { name: lessonTitle })).toBeNull()
})
