import type { Lesson } from '../types/lesson'

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const sectionKinds = [
  'introduction', 'explanation', 'diagrams', 'examples', 'enterprise', 'mistakes',
  'interview', 'exercise', 'checks', 'takeaways', 'reading',
] as const satisfies readonly Lesson['sections'][number]['kind'][]

export function validateLessons(catalog: readonly Lesson[], subjectIds: ReadonlySet<string>): string[] {
  const issues: string[] = []
  const ids = new Set<string>()

  for (const lesson of catalog) {
    const report = (message: string) => issues.push(`${lesson.id}: ${message}`)
    if (!slug.test(lesson.id) || ids.has(lesson.id)) report('invalid or duplicate lesson ID')
    ids.add(lesson.id)
    for (const subjectId of [lesson.subjectId, ...lesson.prerequisiteSubjectIds]) {
      if (!subjectIds.has(subjectId)) report(`unknown subject ${subjectId}`)
    }
    const { min, max } = lesson.durationMinutes
    if (!Number.isInteger(min) || !Number.isInteger(max) || min < 1 || max < min) report('invalid duration')
    if (!Number.isInteger(lesson.version) || lesson.version < 1) report('invalid version')

    const objectiveIds = new Set(lesson.objectives.map(({ id }) => id))
    if (objectiveIds.size !== lesson.objectives.length ||
      lesson.objectives.some(({ id, statement }) => !slug.test(id) || !statement.trim())) {
      report('invalid or duplicate objectives')
    }

    const kinds = new Set(lesson.sections.map(({ kind }) => kind))
    if (kinds.size !== lesson.sections.length) report('duplicate section')
    if (lesson.status === 'published') {
      if (!lesson.title.trim() || !lesson.summary.trim() || !objectiveIds.size || !lesson.prerequisites.length) {
        report('published lesson needs a title, summary, objectives, and prerequisite knowledge')
      }
      for (const kind of sectionKinds) {
        if (!kinds.has(kind)) report(`missing section ${kind}`)
      }
    }

    for (const section of lesson.sections) {
      if (section.kind !== 'checks') continue
      const checkIds = new Set<string>()
      for (const check of section.checks) {
        if (!slug.test(check.id) || checkIds.has(check.id)) report(`invalid or duplicate check ID ${check.id}`)
        checkIds.add(check.id)
        if (!objectiveIds.has(check.objectiveId)) report(`unknown objective ${check.objectiveId}`)
        const options = check.options.map((option) => option.trim())
        if (options.length !== 4 || new Set(options).size !== 4 || options.some((option) => !option) ||
          !Number.isInteger(check.correctIndex) || !options[check.correctIndex]) {
          report(`invalid options or answer for check ${check.id}`)
        }
      }
    }
  }

  return issues
}
