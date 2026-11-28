import type { Lesson } from '../../../types/lesson'

export function lessonUrl(lesson: Pick<Lesson, 'subjectId' | 'id'>) {
  return `/learn/subjects/${lesson.subjectId}/lessons/${lesson.id}`
}
