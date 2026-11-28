import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { expect, it } from 'vitest'
import { routes } from '../src/app/router'

function renderApp(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
}

it('renders the shell and exposes the Dashboard through accessible landmarks', () => {
  renderApp()

  expect(screen.getByRole('banner')).toHaveTextContent('Engineer Field Notes')
  expect(screen.getByRole('navigation', { name: 'Primary' })).toBeVisible()
  const main = screen.getByRole('main')
  expect(within(main).getByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible()
  expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute(
    'href', `#${main.id}`,
  )
})

it('moves keyboard focus to main without changing the lesson route', () => {
  renderApp('/learn/subjects/programming/lessons/value-types-vs-reference-types')
  const skipLink = screen.getByRole('link', { name: 'Skip to main content' })
  skipLink.focus()
  fireEvent.click(skipLink)
  expect(screen.getByRole('main')).toHaveFocus()
  expect(screen.getByRole('heading', { level: 1, name: 'Value Types vs Reference Types in C#' })).toBeVisible()
})

it('updates the mobile menu state and closes it after choosing a destination', async () => {
  renderApp()
  const menu = screen.getByRole('button', { name: 'Menu' })
  expect(menu).toHaveAttribute('aria-expanded', 'false')
  const primary = screen.getByRole('navigation', { name: 'Primary' })
  expect(menu).toHaveAttribute('aria-controls', primary.id)
  fireEvent.click(menu)
  expect(menu).toHaveAttribute('aria-expanded', 'true')
  fireEvent.click(within(primary).getByRole('link', { name: 'Learn' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Learn' })).toBeVisible()
  expect(menu).toHaveAttribute('aria-expanded', 'false')
  expect(screen.getByRole('main')).toHaveFocus()
})

it.each(['Learn', 'Practice', 'Review', 'Interview', 'Journal'])(
  'navigates to %s and moves focus to the new content',
  async (page) => {
    renderApp()
    const nav = within(screen.getByRole('navigation', { name: 'Primary' }))
    const link = nav.getByRole('link', { name: page })

    fireEvent.click(link)

    expect(await screen.findByRole('heading', { level: 1, name: page })).toBeVisible()
    expect(link).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('main')).toHaveFocus()

    fireEvent.click(nav.getByRole('link', { name: 'Dashboard' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible()
  },
)

it('offers a route back to the Dashboard from an unknown address', async () => {
  renderApp('/unknown/path')

  expect(screen.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  fireEvent.click(screen.getByRole('link', { name: 'Return to Dashboard' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible()
})

it('browses a domain, opens a subject, and follows a roadmap reference', async () => {
  renderApp('/learn')
  const main = within(screen.getByRole('main'))
  const primary = within(screen.getByRole('navigation', { name: 'Primary' }))

  expect(main.getAllByRole('heading', { level: 3 })).toHaveLength(8)
  fireEvent.click(main.getByRole('link', { name: 'C# and .NET Engineering' }))
  expect(await main.findByRole('heading', { level: 1, name: 'C# and .NET Engineering' })).toBeVisible()

  fireEvent.click(main.getByRole('link', { name: 'Advanced C#' }))
  expect(await main.findByRole('heading', { level: 1, name: 'Advanced C#' })).toBeVisible()
  expect(primary.getByRole('link', { name: 'Learn' })).toHaveAttribute('aria-current', 'page')
  expect(main.getByText(/demonstrate LINQ deferred execution/i)).toBeVisible()
  expect(main.getByRole('link', { name: 'Object-Oriented Programming' })).toHaveAttribute(
    'href', '/learn/subjects/oop',
  )
  expect(main.getByRole('link', { name: 'Open lesson Deferred LINQ Execution and Materialization' })).toBeVisible()
  expect(main.getByRole('link', { name: 'Week 2' })).toHaveAttribute('href', '/learn/roadmap#week-2')

  fireEvent.click(main.getByRole('link', { name: 'Week 2' }))
  const week = await main.findByRole('heading', { name: 'Week 2 — Advanced C# and Collections' })
  expect(week).toBeVisible()
  const entry = week.closest('li')
  expect(entry).toHaveAttribute('id', 'week-2')
  await waitFor(() => expect(entry).toHaveFocus())
})

it.each([
  ['/learn/domains/missing', 'Domain not found'],
  ['/learn/subjects/missing', 'Subject not found'],
])('offers curriculum recovery for %s', async (path, heading) => {
  renderApp(path)
  expect(screen.getByRole('heading', { level: 1, name: heading })).toBeVisible()
  fireEvent.click(screen.getByRole('link', { name: 'Browse the curriculum' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Learn' })).toBeVisible()
})

it('finds a published lesson from Learn and exposes domain and subject breadcrumbs', async () => {
  renderApp('/learn')
  const search = screen.getByRole('searchbox', { name: 'Search Learn' })
  fireEvent.change(search, { target: { value: '  LINQ   deferred  ' } })

  const results = await screen.findByRole('region', { name: 'Search results' })
  expect(screen.queryByRole('heading', { name: 'Engineering domains' })).toBeNull()
  fireEvent.click(within(results).getByRole('link', { name: 'Deferred LINQ Execution and Materialization' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Deferred LINQ Execution and Materialization' })).toBeVisible()
  const breadcrumb = within(screen.getByRole('navigation', { name: 'Breadcrumb' }))
  expect(breadcrumb.getByRole('link', { name: 'C# and .NET Engineering' })).toHaveAttribute('href', '/learn/domains/dotnet')
  expect(breadcrumb.getByRole('link', { name: 'Advanced C#' })).toHaveAttribute('href', '/learn/subjects/advanced-csharp')
})

it('restores a search from its URL and clears an empty result back to browsing', async () => {
  renderApp('/learn?q=does-not-exist')
  const search = screen.getByRole('searchbox', { name: 'Search Learn' })
  expect(search).toHaveValue('does-not-exist')
  expect(screen.getByRole('status')).toHaveTextContent(/No matches/)
  fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
  expect(search).toHaveFocus()
  expect(search).toHaveValue('')
  expect(await screen.findByRole('heading', { name: 'Engineering domains' })).toBeVisible()
})

it('jumps to a roadmap week and returns focus to the week picker', async () => {
  renderApp('/learn/roadmap')
  const picker = screen.getByRole('navigation', { name: 'Jump to a week' })
  expect(within(picker).getAllByRole('link')).toHaveLength(16)
  const jump = within(picker).getByRole('link', { name: 'Jump to week 12' })
  fireEvent.click(jump)
  const week = screen.getByRole('heading', { name: /^Week 12 —/ }).closest('li')!
  await waitFor(() => expect(week).toHaveFocus())
  expect(jump).toHaveAttribute('aria-current', 'location')
  fireEvent.click(within(week).getByRole('link', { name: 'Back to week picker' }))
  await waitFor(() => expect(within(picker).getByRole('heading')).toHaveFocus())
  expect(jump).not.toHaveAttribute('aria-current')
})
