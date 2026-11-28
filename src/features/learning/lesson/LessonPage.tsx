import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { domains } from '../../../content/curriculum/domains'
import { subjects } from '../../../content/curriculum/subjects'
import { getPublishedLessons } from '../../../content/lessons'
import type { Lesson, LessonSection } from '../../../types/lesson'
import {
  CommonMistakes, ConceptExplanation, EnterpriseExample, Example, FurtherReading,
  InterviewQuestion, KeyTakeaways, KnowledgeCheck, LessonHeader, LessonNavigation,
  LessonPager, LessonSectionView, PracticalExercise, TechnicalDiagram,
} from './LessonComponents'
import { LessonProgress } from './LessonProgress'
import styles from './LessonPage.module.css'
import learnStyles from '../LearnPage.module.css'

const sectionTitles: Record<LessonSection['kind'], string> = {
  introduction: 'Concept introduction',
  explanation: 'Technical explanation',
  diagrams: 'Visual explanation',
  examples: 'C# examples',
  enterprise: 'Enterprise engineering example',
  mistakes: 'Common mistakes and misconceptions',
  interview: 'Interview questions',
  exercise: 'Practical coding exercise',
  checks: 'Knowledge checks',
  takeaways: 'Key takeaways',
  reading: 'Further reading',
}

function sectionTitle(section: LessonSection) {
  if (section.kind === 'examples' && section.examples.every(({ language }) => language === 'Text')) {
    return 'Worked example'
  }
  if (section.kind === 'exercise' && section.exercise.language === 'Text') return 'Practical exercise'
  return sectionTitles[section.kind]
}

function SectionContent({ section, lesson }: { section: LessonSection; lesson: Lesson }) {
  switch (section.kind) {
    case 'introduction':
    case 'explanation':
      return <ConceptExplanation paragraphs={section.paragraphs} />
    case 'diagrams':
      return section.diagrams.map((diagram) => <TechnicalDiagram key={diagram.title} diagram={diagram} />)
    case 'examples':
      return section.examples.map((example) => <Example key={example.title} example={example} />)
    case 'enterprise':
      return <EnterpriseExample paragraphs={section.paragraphs} />
    case 'mistakes':
      return <CommonMistakes items={section.items} />
    case 'interview':
      return section.questions.map((item) => <InterviewQuestion key={item.question} item={item} />)
    case 'exercise':
      return <PracticalExercise exercise={section.exercise} />
    case 'checks':
      return section.checks.map((item) => (
        <KnowledgeCheck key={item.id} item={item}
          objective={lesson.objectives.find(({ id }) => id === item.objectiveId)?.statement ?? ''} />
      ))
    case 'takeaways':
      return <KeyTakeaways items={section.items} />
    case 'reading':
      return <FurtherReading resources={section.resources} />
  }
}

export function LessonPage() {
  const { subjectId, lessonId } = useParams()
  const { hash } = useLocation()
  const subject = subjects.find(({ id }) => id === subjectId)
  const domain = domains.find(({ id }) => id === subject?.domainId)
  const subjectUrl = subject ? `/learn/subjects/${subject.id}` : '/learn'
  const published = subject ? getPublishedLessons(subject.id) : []
  const index = published.findIndex(({ id }) => id === lessonId)
  const lesson = published[index]

  useEffect(() => {
    if (!lesson || !hash) return
    const frame = requestAnimationFrame(() => {
      const heading = document.getElementById(hash.slice(1))
      if (heading instanceof HTMLHeadingElement) heading.focus()
    })
    return () => cancelAnimationFrame(frame)
  }, [hash, lesson])

  if (!subject || !lesson) {
    return <>
      <h1>Lesson unavailable</h1>
      <p>This lesson may be unpublished or the address may be incorrect.</p>
      <p><Link to={subjectUrl}>{subject ? 'Back to subject' : 'Browse the curriculum'}</Link></p>
    </>
  }

  const entries = [
    { id: 'objectives', title: 'Learning objectives' },
    { id: 'prerequisites', title: 'Prerequisite knowledge' },
    ...lesson.sections.map((section) => ({ id: section.kind, title: sectionTitle(section) })),
  ]

  return (
    <article className={styles.article} key={lesson.id}>
      <nav aria-label="Breadcrumb" className={learnStyles.breadcrumb}>
        <Link to="/learn">Learn</Link>
        {domain && <Link to={`/learn/domains/${domain.id}`}>{domain.title}</Link>}
        <Link to={subjectUrl}>{subject.title}</Link>
      </nav>
      <LessonHeader lesson={lesson} />
      <LessonNavigation entries={entries} />
      <LessonSectionView id="objectives" title="Learning objectives">
        <KeyTakeaways items={lesson.objectives.map(({ statement }) => statement)} />
      </LessonSectionView>
      <LessonSectionView id="prerequisites" title="Prerequisite knowledge">
        <KeyTakeaways items={lesson.prerequisites} />
        {lesson.prerequisiteSubjectIds.length > 0 && (
          <ul>{lesson.prerequisiteSubjectIds.map((id) => (
            <li key={id}><Link to={`/learn/subjects/${id}`}>{subjects.find((entry) => entry.id === id)?.title ?? id}</Link></li>
          ))}</ul>
        )}
      </LessonSectionView>
      {lesson.sections.map((section) => (
        <LessonSectionView key={section.kind} id={section.kind} title={sectionTitle(section)}>
          <SectionContent section={section} lesson={lesson} />
        </LessonSectionView>
      ))}
      <LessonProgress key={`${lesson.id}:${lesson.version}`} lesson={lesson} />
      <LessonPager subjectUrl={subjectUrl} previous={published[index - 1]} next={published[index + 1]} />
    </article>
  )
}
