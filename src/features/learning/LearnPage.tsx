import { ArrowRight, Circle, CircleCheck, CircleDashed, Clock } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router'
import { domains } from '../../content/curriculum/domains'
import { learningLevels } from '../../content/curriculum/learningLevels'
import { roadmap } from '../../content/curriculum/roadmap'
import { subjects } from '../../content/curriculum/subjects'
import { getPublishedLessons, lessons } from '../../content/lessons'
import { readLessonStatus } from '../../lib/lessonProgress'
import controls from '../../components/ui/Controls.module.css'
import { lessonUrl } from './lesson/lessonUrl'
import type { EngineeringSubject } from '../../types/curriculum'
import { CatalogSearch } from './CatalogSearch'
import styles from './LearnPage.module.css'

const subjectsById = new Map(subjects.map((subject) => [subject.id, subject]))

function SubjectLink({ subject }: { subject: EngineeringSubject }) {
  return <Link to={`/learn/subjects/${subject.id}`}>{subject.title}</Link>
}

function SubjectSummary({ subject }: { subject: EngineeringSubject }) {
  return (
    <li className={styles.card}>
      <h3><SubjectLink subject={subject} /></h3>
      <p>{subject.description}</p>
      <p className={styles.meta}>
        {subject.difficulty} · {subject.estimatedHours} hours · {subject.interviewPriority} interview priority
      </p>
    </li>
  )
}

function CurriculumNotFound({ kind }: { kind: string }) {
  return (
    <>
      <h1>{kind} not found</h1>
      <p><Link to="/learn">Browse the curriculum</Link></p>
    </>
  )
}

export function LearnPage() {
  const [searchParams] = useSearchParams()
  const hasSearch = Boolean(searchParams.get('q')?.trim())
  const publishedCount = lessons.filter(({ status }) => status === 'published').length
  return (
    <>
      <h1>Learn</h1>
      <p>Explore {publishedCount} published lessons and {subjects.length} subjects across {domains.length} engineering domains.</p>
      <p><Link to="/learn/roadmap">{roadmap.title}</Link></p>
      <CatalogSearch />
      {!hasSearch && <>
        <section className={styles.section}>
          <h2>Engineering domains</h2>
          <ul className={styles.cards} role="list">
            {domains.map((domain) => (
              <li className={styles.card} key={domain.id}>
                <h3><Link to={`/learn/domains/${domain.id}`}>{domain.title}</Link></h3>
                <p className={styles.meta}>
                  Domain {domain.letter} · {subjects.filter((subject) => subject.domainId === domain.id).length} subjects
                </p>
              </li>
            ))}
          </ul>
        </section>
        <section className={styles.section}>
          <h2>Learning levels</h2>
          <dl className={styles.levels}>
            {learningLevels.map((level) => (
              <div key={level.id}>
                <dt>{level.id} — {level.title}</dt>
                <dd>{level.evidence}</dd>
              </div>
            ))}
          </dl>
        </section>
      </>}
    </>
  )
}

export function DomainPage() {
  const { domainId } = useParams()
  const domain = domains.find(({ id }) => id === domainId)
  if (!domain) return <CurriculumNotFound kind="Domain" />

  return (
    <>
      <nav aria-label="Breadcrumb" className={styles.breadcrumb}><Link to="/learn">Learn</Link></nav>
      <h1>{domain.title}</h1>
      <section className={styles.section}>
        <h2>Subjects</h2>
        <ul className={styles.cards} role="list">
          {subjects.filter((subject) => subject.domainId === domain.id).map((subject) => (
            <SubjectSummary key={subject.id} subject={subject} />
          ))}
        </ul>
      </section>
    </>
  )
}

export function SubjectPage() {
  const { subjectId } = useParams()
  const subject = subjectId ? subjectsById.get(subjectId) : undefined
  const domain = domains.find(({ id }) => id === subject?.domainId)
  if (!subject || !domain) return <CurriculumNotFound kind="Subject" />
  const publishedLessons = getPublishedLessons(subject.id)

  return (
    <>
      <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
        <Link to="/learn">Learn</Link>
        <Link to={`/learn/domains/${domain.id}`}>{domain.title}</Link>
      </nav>
      <h1>{subject.title}</h1>
      <p>{subject.description}</p>
      <dl className={styles.facts}>
        <div><dt>Difficulty</dt><dd>{subject.difficulty}</dd></div>
        <div><dt>Estimated study time</dt><dd>{subject.estimatedHours} hours</dd></div>
        <div><dt>Interview priority</dt><dd>{subject.interviewPriority}</dd></div>
      </dl>
      <section className={styles.section} aria-labelledby="subject-lessons">
        <h2 id="subject-lessons">Lessons</h2>
        {publishedLessons.length === 0 ? <p>Lessons for this subject have yet to be published.</p> : (
          <ul className={styles.cards} role="list">
            {publishedLessons.map((lesson) => {
              const { min, max } = lesson.durationMinutes
              const status = readLessonStatus(lesson)
              const StatusIcon = status === 'Completed' ? CircleCheck : status === 'In progress' ? CircleDashed : Circle
              return (
                <li className={`${styles.card} ${styles.lessonCard}`} key={lesson.id}>
                  <span className={controls.badge}><StatusIcon size={14} aria-hidden="true" />{status}</span>
                  <h3 id={`lesson-${lesson.id}`}>{lesson.title}</h3>
                  <p>{lesson.summary}</p>
                  <p className={styles.lessonMeta}>
                    <Clock size={15} aria-hidden="true" />
                    {lesson.difficulty} · {min === max ? min : `${min}–${max}`} minutes
                  </p>
                  <Link className={controls.button} to={lessonUrl(lesson)} aria-labelledby={`open-${lesson.id} lesson-${lesson.id}`}>
                    <span id={`open-${lesson.id}`}>Open lesson</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>
      <section className={styles.section}>
        <h2>Learning objectives</h2>
        <ol className={styles.items}>
          {subject.objectives.map(({ statement }) => <li key={statement}>{statement}</li>)}
        </ol>
      </section>
      <section className={styles.section}>
        <h2>Prerequisites</h2>
        {subject.prerequisiteSubjectIds.length === 0 ? <p>No prerequisites.</p> : (
          <ul className={styles.items}>
            {subject.prerequisiteSubjectIds.map((id) => (
              <li key={id}>{renderSubjectReference(id)}</li>
            ))}
          </ul>
        )}
      </section>
      <section className={styles.section}>
        <h2>Roadmap weeks</h2>
        <ul className={styles.items}>
          {subject.roadmapWeeks.map((week) => (
            <li key={week}><Link to={`/learn/roadmap#week-${week}`}>Week {week}</Link></li>
          ))}
        </ul>
      </section>
    </>
  )
}

function renderSubjectReference(id: string) {
  const subject = subjectsById.get(id)
  return subject ? <SubjectLink subject={subject} /> : id
}

export function RoadmapPage() {
  const { hash, key } = useLocation()

  useEffect(() => {
    if (hash !== '#week-picker' && !roadmap.weeks.some(({ number }) => hash === `#week-${number}`)) return
    const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.focus())
    return () => cancelAnimationFrame(frame)
  }, [hash, key])

  return (
    <>
      <nav aria-label="Breadcrumb" className={styles.breadcrumb}><Link to="/learn">Learn</Link></nav>
      <h1>{roadmap.title}</h1>
      <p>Pick a week, then open a subject to see its lessons and study objectives.</p>
      <nav className={styles.weekPicker} aria-labelledby="week-picker">
        <h2 id="week-picker" tabIndex={-1}>Jump to a week</h2>
        <ol role="list">
          {roadmap.weeks.map(({ number }) => {
            const target = `#week-${number}`
            return (
              <li key={number}>
                <Link className={controls.button} to={{ hash: target }}
                  aria-label={`Jump to week ${number}`}
                  aria-current={hash === target ? 'location' : undefined}>
                  {number}
                </Link>
              </li>
            )
          })}
        </ol>
      </nav>
      <ol className={`${styles.cards} ${styles.roadmapCards}`} role="list">
        {roadmap.weeks.map((week) => (
          <li key={week.number} className={styles.card} id={`week-${week.number}`}
            data-selected={hash === `#week-${week.number}`} tabIndex={-1}>
            <h2>Week {week.number} — {week.title}</h2>
            <ul className={styles.items}>
              {week.subjectIds.map((id) => <li key={id}>{renderSubjectReference(id)}</li>)}
            </ul>
            <Link className={styles.returnToWeeks} to={{ hash: '#week-picker' }}>Back to week picker</Link>
          </li>
        ))}
      </ol>
    </>
  )
}
