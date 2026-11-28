import { expect, it } from 'vitest'
import { domains } from '../src/content/curriculum/domains'
import { roadmap } from '../src/content/curriculum/roadmap'
import { subjects } from '../src/content/curriculum/subjects'
import { hasPrerequisiteCycle } from '../src/lib/validateCurriculum'

const domainIds = new Set<string>(domains.map(({ id }) => id))
const subjectIds = new Set(subjects.map(({ id }) => id))

it('registers eight unique and populated domains and 32 unique subjects', () => {
  expect(domains).toHaveLength(8)
  expect(domainIds.size).toBe(8)
  expect(subjects).toHaveLength(32)
  expect(subjectIds.size).toBe(32)
  expect(new Set(subjects.map(({ domainId }) => domainId))).toEqual(domainIds)
})

it('defines complete objective lists and allocates each subject to the roadmap', () => {
  for (const subject of subjects) {
    expect(subject.objectives.length, subject.id).toBeGreaterThanOrEqual(8)
    expect(subject.objectives.length, subject.id).toBeLessThanOrEqual(15)
    expect(new Set(subject.objectives.map(({ statement }) => statement.trim())).size)
      .toBe(subject.objectives.length)
    expect(subject.objectives.every(({ statement }) => statement.trim().length > 0)).toBe(true)
    expect(subject.estimatedHours).toBeGreaterThan(0)
    expect(subject.roadmapWeeks.length, subject.id).toBeGreaterThan(0)
    expect(subject.roadmapWeeks).toEqual(
      roadmap.weeks.filter(({ subjectIds }) => subjectIds.includes(subject.id)).map(({ number }) => number),
    )
  }
})

it('references only registered prerequisites and has no dependency cycles', () => {
  const graph = new Map(subjects.map(({ id, prerequisiteSubjectIds }) => [id, prerequisiteSubjectIds]))
  for (const [id, prerequisites] of graph) {
    expect(prerequisites.every((prerequisite) => subjectIds.has(prerequisite)), id).toBe(true)
  }
  expect(hasPrerequisiteCycle(graph)).toBe(false)
})

it('detects a prerequisite cycle across multiple subjects', () => {
  expect(hasPrerequisiteCycle(new Map([
    ['a', ['b']],
    ['b', ['c']],
    ['c', ['a']],
  ]))).toBe(true)
})

it('defines weeks 1 through 16 in order and references only registered subjects', () => {
  expect(roadmap.weeks.map(({ number }) => number)).toEqual(
    Array.from({ length: 16 }, (_, index) => index + 1),
  )
  for (const week of roadmap.weeks) {
    expect(week.subjectIds.length).toBeGreaterThan(0)
    expect(new Set(week.subjectIds).size).toBe(week.subjectIds.length)
    expect(week.subjectIds.every((id) => subjectIds.has(id)), week.title).toBe(true)
  }
})
