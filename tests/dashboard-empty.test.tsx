import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, it, vi } from 'vitest'
import { DashboardPage } from '../src/features/dashboard/DashboardPage'

vi.mock('../src/content/lessons', async (importOriginal) => ({
  ...await importOriginal<typeof import('../src/content/lessons')>(),
  lessons: [],
}))

it('offers the curriculum when there is no published lesson to recommend', () => {
  render(<MemoryRouter><DashboardPage /></MemoryRouter>)
  const mission = within(screen.getByRole('region', { name: 'Today’s learning mission' }))
  expect(mission.getByText('No lessons are available yet. Explore the curriculum while new lessons are being prepared.')).toBeVisible()
  expect(mission.getByRole('link', { name: 'Explore the curriculum' })).toHaveAttribute('href', '/learn')
  expect(mission.queryByRole('link', { name: 'Open lesson' })).toBeNull()
})
