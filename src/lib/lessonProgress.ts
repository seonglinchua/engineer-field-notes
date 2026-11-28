import type { Lesson } from '../types/lesson'

type LessonIdentity = Pick<Lesson, 'id' | 'version'>
type ProgressRecord = { firstOpenedAt: string; completedAt?: string }
type SaveResult = { completed: boolean } | undefined

export const lessonProgressPrefix = 'engineer-field-notes.lesson-progress.v1:'

function keyFor(lesson: LessonIdentity) {
  return `${lessonProgressPrefix}${lesson.id}:${lesson.version}`
}

function isTimestamp(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
}

function read(lesson: LessonIdentity): ProgressRecord | null {
  const raw = window.localStorage.getItem(keyFor(lesson))
  if (raw === null) return null
  const record = JSON.parse(raw) as Partial<ProgressRecord> | null
  if (!record || !isTimestamp(record.firstOpenedAt) ||
      (record.completedAt !== undefined && !isTimestamp(record.completedAt))) {
    throw new Error('Invalid lesson progress')
  }
  return { firstOpenedAt: record.firstOpenedAt, completedAt: record.completedAt }
}

export function readLessonStatus(lesson: LessonIdentity) {
  try {
    const record = read(lesson)
    return record?.completedAt ? 'Completed' : record ? 'In progress' : 'Not started'
  } catch {
    return 'Progress unavailable'
  }
}

export function saveLessonProgress(lesson: LessonIdentity, complete = false, now = new Date()): SaveResult {
  try {
    const existing = read(lesson)
    if (existing?.completedAt || (existing && !complete)) {
      return { completed: Boolean(existing.completedAt) }
    }
    const timestamp = now.toISOString()
    const record: ProgressRecord = {
      firstOpenedAt: existing?.firstOpenedAt ?? timestamp,
      completedAt: complete ? timestamp : undefined,
    }
    window.localStorage.setItem(keyFor(lesson), JSON.stringify(record))
    return { completed: complete }
  } catch {
    return undefined
  }
}

export function readLearningCounts(catalog: readonly Lesson[]) {
  try {
    const startedSubjects = new Set<string>()
    const completedLessons = new Set<string>()
    for (const lesson of catalog) {
      if (lesson.status !== 'published') continue
      const record = read(lesson)
      if (!record) continue
      startedSubjects.add(lesson.subjectId)
      if (record.completedAt) completedLessons.add(lesson.id)
    }
    return { subjectsStarted: startedSubjects.size, lessonsCompleted: completedLessons.size }
  } catch {
    return undefined
  }
}
