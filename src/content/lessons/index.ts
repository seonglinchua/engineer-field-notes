import type { Lesson } from '../../types/lesson'
import { valueTypesLesson } from './valueTypes'
import { encapsulationLesson } from './encapsulation'
import { foundationLessons } from './foundations'

export const lessons: readonly Lesson[] = [valueTypesLesson, encapsulationLesson, ...foundationLessons]

export function getPublishedLessons(subjectId: string, catalog: readonly Lesson[] = lessons) {
  return catalog.filter((lesson) => lesson.subjectId === subjectId && lesson.status === 'published')
}
