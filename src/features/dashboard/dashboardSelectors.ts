import { roadmap } from '../../content/curriculum/roadmap'
import { subjects } from '../../content/curriculum/subjects'
import { getPublishedLessons, lessons } from '../../content/lessons'
import type { Lesson } from '../../types/lesson'

const dayMs = 86_400_000
const weekDays = 7

function calendarDay(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return undefined
  const timestamp = Date.parse(date)
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== date) return undefined
  return timestamp
}

export function localDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function selectPreparation(startDate: string, today: string) {
  const start = calendarDay(startDate)
  const now = calendarDay(today)
  if (start === undefined || now === undefined) return undefined

  const endDate = new Date(start + (roadmap.weeks.length * weekDays - 1) * dayMs).toISOString().split('T')[0]
  if (endDate.length !== 10) return undefined

  const weekIndex = Math.floor((now - start) / (weekDays * dayMs))
  const current = roadmap.weeks[weekIndex]
  return {
    startDate,
    endDate,
    current,
    upcoming: roadmap.weeks[Math.max(0, weekIndex + 1)],
    phase: weekIndex < 0 ? 'scheduled' : current ? 'active' : 'elapsed',
  } as const
}

export function selectMission(subjectIds: readonly string[], catalog: readonly Lesson[] = lessons) {
  const available = catalog.filter(({ subjectId }) => subjects.some(({ id }) => id === subjectId))
  const prioritized = subjectIds.map((id) => getPublishedLessons(id, available)[0]).find(Boolean)
  const lesson = prioritized ?? available.find(({ status }) => status === 'published')
  const subject = subjects.find(({ id }) => id === lesson?.subjectId)
  return lesson && subject ? { lesson, subject, matchesCurrentWeek: subjectIds.includes(subject.id) } : undefined
}

export function selectWeekSubjects(subjectIds: readonly string[]) {
  return subjectIds.flatMap((id) => {
    const subject = subjects.find((entry) => entry.id === id)
    return subject ? [subject] : []
  })
}
