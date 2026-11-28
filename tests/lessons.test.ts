import { expect, it } from 'vitest'
import { subjects } from '../src/content/curriculum/subjects'
import { getPublishedLessons, lessons } from '../src/content/lessons'
import { validateLessons } from '../src/lib/validateLessons'
import type { Lesson } from '../src/types/lesson'

const subjectIds = new Set(subjects.map(({ id }) => id))
const lesson = lessons[0]

it('validates the catalog and publishes the two Programming Fundamentals lessons in order', () => {
  expect(validateLessons(lessons, subjectIds)).toEqual([])
  expect(getPublishedLessons('programming').map(({ id }) => id)).toEqual([
    'value-types-vs-reference-types', 'encapsulation-and-invariants',
  ])
  expect(lessons.filter(({ status }) => status === 'published')).toHaveLength(33)
  expect(new Set(lessons.filter(({ status }) => status === 'published').map(({ subjectId }) => subjectId)))
    .toEqual(subjectIds)
  expect(lesson.sections.find(({ kind }) => kind === 'examples')).toMatchObject({
    examples: expect.arrayContaining([expect.objectContaining({ title: 'Boxing and unboxing' })]),
  })
  const checks = lesson.sections.find((section) => section.kind === 'checks')
  expect(checks?.checks).toHaveLength(5)
})

it('provides each published lesson with a captioned visual and a readable explanation', () => {
  for (const lesson of lessons.filter(({ status }) => status === 'published')) {
    const section = lesson.sections.find((entry) => entry.kind === 'diagrams')
    expect(section?.diagrams.length, lesson.id).toBeGreaterThan(0)
    for (const visual of section?.diagrams ?? []) {
      expect(visual.title.trim(), lesson.id).not.toBe('')
      expect(visual.description.trim(), lesson.id).not.toBe('')
      if (visual.kind === 'illustration') expect(visual.alt.trim()).not.toBe('')
    }
  }
})

it('excludes drafts and lessons owned by another subject', () => {
  const draft: Lesson = { ...lesson, id: 'draft', status: 'draft', sections: [] }
  const other: Lesson = { ...lesson, id: 'other', subjectId: 'oop' }
  expect(validateLessons([draft, other], subjectIds)).toEqual([])
  expect(getPublishedLessons('programming', [draft, other, lesson])).toEqual([lesson])
})

it('detects invalid cross-references and missing published sections', () => {
  const candidate: Lesson = { ...lesson, subjectId: 'unknown', prerequisiteSubjectIds: ['missing'],
    objectives: [], sections: lesson.sections.filter(({ kind }) => kind === 'checks') }
  expect(validateLessons([candidate, candidate], subjectIds)).toEqual(expect.arrayContaining([
    `${lesson.id}: invalid or duplicate lesson ID`,
    `${lesson.id}: unknown subject unknown`,
    `${lesson.id}: unknown subject missing`,
    `${lesson.id}: missing section examples`,
    `${lesson.id}: unknown objective boxing`,
  ]))
})
