import { domains } from '../../content/curriculum/domains'
import { subjects } from '../../content/curriculum/subjects'
import { lessons } from '../../content/lessons'
import { lessonUrl } from './lesson/lessonUrl'

const domainNames = new Map<string, string>(domains.map(({ id, title }) => [id, title]))
const subjectNames = new Map(subjects.map(({ id, title }) => [id, title]))

const catalog = [
  ...domains.map(({ id, title }) => ({
    title, to: `/learn/domains/${id}`, type: 'Domain', context: '', detail: '',
  })),
  ...subjects.map(({ id, title, domainId, description }) => ({
    title, to: `/learn/subjects/${id}`, type: 'Subject',
    context: domainNames.get(domainId) ?? '', detail: description,
  })),
  ...lessons.filter(({ status }) => status === 'published').map((lesson) => ({
    title: lesson.title, to: lessonUrl(lesson), type: 'Lesson',
    context: subjectNames.get(lesson.subjectId) ?? '', detail: lesson.summary,
  })),
]

export function searchCatalog(query: string) {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return []
  const words = normalized.split(/\s+/)
  return catalog.flatMap((entry) => {
    const title = entry.title.toLowerCase()
    const searchable = `${title} ${entry.context} ${entry.detail}`.toLowerCase()
    if (!words.every((word) => searchable.includes(word))) return []
    const rank = title === normalized ? 0 : title.startsWith(normalized) ? 1
      : words.every((word) => title.includes(word)) ? 2 : 3
    return [{ entry, rank }]
  }).sort((left, right) => left.rank - right.rank).map(({ entry }) => entry)
}
