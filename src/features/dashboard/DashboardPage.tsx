import { ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Link } from 'react-router'
import { domains } from '../../content/curriculum/domains'
import { roadmap } from '../../content/curriculum/roadmap'
import { lessons } from '../../content/lessons'
import { lessonProgressPrefix, readLearningCounts } from '../../lib/lessonProgress'
import { lessonUrl } from '../learning/lesson/LessonComponents'
import { localDate, selectMission, selectPreparation, selectWeekSubjects } from './dashboardSelectors'
import controls from '../../components/ui/Controls.module.css'
import styles from './DashboardPage.module.css'

const startDateKey = 'engineer-field-notes.preparation-start'
const readinessCategories = [
  'C# and .NET', 'SQL Server', 'Software Architecture', 'System Design',
  'Coding and Algorithms', 'Technical Communication',
]

type MasteryState = 'Not Started' | 'Learning' | 'Practicing' | 'Interview Ready'
type AssessedMastery = Readonly<Partial<Record<(typeof domains)[number]['id'], MasteryState>>>
type Preparation = ReturnType<typeof selectPreparation>

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' })

function readStartDate() {
  try {
    return localStorage.getItem(startDateKey) ?? ''
  } catch {
    return ''
  }
}

function DashboardSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className={styles.section} aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {children}
    </section>
  )
}

function PreparationOverview({ preparation, today, onSave }: {
  preparation: Preparation; today: string; onSave: (date: string) => void
}) {
  const [date, setDate] = useState(preparation?.startDate ?? '')
  const [feedback, setFeedback] = useState('')

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectPreparation(date, today)) {
      setFeedback('Enter a valid preparation start date.')
      return
    }
    try {
      localStorage.setItem(startDateKey, date)
      setFeedback('Preparation start date saved.')
    } catch {
      setFeedback('Start date applied for this visit. Browser storage is unavailable.')
    }
    onSave(date)
  }

  return (
    <DashboardSection id="preparation" title="Preparation overview">
      <p className={styles.lede}>Senior Software Engineer Interview Preparation</p>
      <p>{roadmap.weeks.length}-week learning program</p>
      {preparation ? (
        <dl className={styles.details}>
          <div><dt>Target preparation period</dt><dd>
            <time dateTime={preparation.startDate}>{dateFormat.format(new Date(preparation.startDate))}</time>
            {' – '}
            <time dateTime={preparation.endDate}>{dateFormat.format(new Date(preparation.endDate))}</time>
          </dd></div>
          <div><dt>Current roadmap week</dt><dd>{
            preparation.current ? `Week ${preparation.current.number}`
              : preparation.phase === 'scheduled' ? 'Program starts on the selected date' : 'Scheduled period ended'
          }</dd></div>
          {preparation.current && <div><dt>Current technical focus</dt><dd>{preparation.current.title}</dd></div>}
        </dl>
      ) : <p>Set a preparation start date to see your current roadmap week and target preparation period.</p>}
      <form className={styles.dateForm} onSubmit={save}>
        <label htmlFor="preparation-start">Preparation start date</label>
        <div>
          <input id="preparation-start" type="date" required value={date} onChange={(event) => setDate(event.target.value)} />
          <button className={controls.button} type="submit">Save start date</button>
        </div>
        <div role="status">{feedback}</div>
      </form>
      <p><Link className={controls.button} to="/learn/roadmap">View the full roadmap</Link></p>
    </DashboardSection>
  )
}

function TodaysMission({ mission, hasActiveWeek }: {
  mission: ReturnType<typeof selectMission>; hasActiveWeek: boolean
}) {
  const duration = mission?.lesson.durationMinutes
  return (
    <DashboardSection id="mission" title="Today’s learning mission">
      <div className={styles.mission}>
        {mission && duration ? (
          <>
            <span className={controls.badge}>Available now</span>
            <h3>{mission.lesson.title}</h3>
            <p>{mission.subject.title} · {duration.min === duration.max ? duration.min : `${duration.min}–${duration.max}`} minutes</p>
            {hasActiveWeek && !mission.matchesCurrentWeek && (
              <p>No published lesson matches this week’s topics. This recommendation is from the wider curriculum.</p>
            )}
            <p><Link className={`${controls.button} ${controls.primary}`} to={lessonUrl(mission.lesson)}>
              Open lesson <ArrowRight size={16} aria-hidden="true" />
            </Link></p>
            <h4>Learning objectives</h4>
            <ul className={styles.items}>
              {mission.lesson.objectives.map(({ id, statement }) => <li key={id}>{statement}</li>)}
            </ul>
          </>
        ) : (
          <>
            <p>No lessons are available yet. Explore the curriculum while new lessons are being prepared.</p>
            <p><Link to="/learn">Explore the curriculum</Link></p>
          </>
        )}
      </div>
    </DashboardSection>
  )
}

function StatusCards({ entries }: { entries: readonly { id: string; label: ReactNode; status: string }[] }) {
  return <dl className={styles.cards}>
    {entries.map(({ id, label, status }) => (
      <div key={id}><dt>{label}</dt><dd>{status}</dd></div>
    ))}
  </dl>
}

function LearningProgress() {
  const [counts, setCounts] = useState(() => readLearningCounts(lessons))

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key === null || event.key.startsWith(lessonProgressPrefix)) {
        setCounts(readLearningCounts(lessons))
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const publishedCount = lessons.filter(({ status }) => status === 'published').length
  const metrics = [
    { label: 'Subjects Started', value: counts?.subjectsStarted },
    { label: 'Lessons Completed', value: counts?.lessonsCompleted },
    { label: 'Review Items Due' },
    { label: 'Weekly Study Time' },
  ]
  return (
    <DashboardSection id="progress" title="Learning progress">
      <StatusCards entries={metrics.map(({ label, value }) => ({ id: label, label, status: value === undefined ? 'Not tracked' : String(value) }))} />
      {counts && publishedCount > 0 && (
        <div className={styles.progressSummary}>
          <label htmlFor="overall-lesson-progress">Overall lesson progress</label>
          <span>{counts.lessonsCompleted} / {publishedCount}</span>
          <progress id="overall-lesson-progress" value={counts.lessonsCompleted} max={publishedCount} />
        </div>
      )}
    </DashboardSection>
  )
}

function EngineeringMastery({ assessments }: { assessments?: AssessedMastery }) {
  return (
    <DashboardSection id="mastery" title="Engineering mastery">
      <StatusCards entries={domains.map(({ id, title }) => ({
        id,
      label: <Link to={`/learn/domains/${id}`}>{title}</Link>,
        status: assessments?.[id] ?? 'Not assessed',
      }))} />
    </DashboardSection>
  )
}

function weekUrl(week: number) {
  return `/learn/roadmap#week-${week}`
}

function RoadmapOverview({ preparation }: { preparation: Preparation }) {
  const current = preparation?.current
  const upcoming = preparation?.upcoming
  const subjects = selectWeekSubjects(current?.subjectIds ?? [])
  return (
    <DashboardSection id="roadmap" title="Sixteen-week roadmap">
      {current ? (
        <>
          <h3>Week {current.number} — {current.title}</h3>
          <h4>Subjects and planned learning objectives</h4>
          <ul className={styles.items}>
            {subjects.map((subject) => (
              <li key={subject.id}>
                <Link to={`/learn/subjects/${subject.id}`}>{subject.title}</Link>
                <ul>{subject.objectives.map(({ statement }) => <li key={statement}>{statement}</li>)}</ul>
              </li>
            ))}
          </ul>
        </>
      ) : <p>Explore the weekly topics across the full preparation schedule.</p>}
      {upcoming ? <p>Upcoming: <Link to={weekUrl(upcoming.number)}>Week {upcoming.number} — {upcoming.title}</Link></p>
        : current && <p>This is the final scheduled week.</p>}
      {!current && (
        <ol className={styles.roadmap}>
          {roadmap.weeks.map(({ number, title }) => <li key={number}><Link to={weekUrl(number)}>{title}</Link></li>)}
        </ol>
      )}
      <p><Link to="/learn/roadmap">Open the 16-week roadmap</Link></p>
    </DashboardSection>
  )
}

function InterviewReadiness() {
  return (
    <DashboardSection id="readiness" title="Interview readiness">
      <StatusCards entries={readinessCategories.map((label) => ({ id: label, label, status: 'Not assessed' }))} />
    </DashboardSection>
  )
}

export function DashboardPage() {
  const [startDate, setStartDate] = useState(readStartDate)
  const [today, setToday] = useState(() => localDate(new Date()))

  useEffect(() => {
    const now = new Date()
    const midnight = new Date(now)
    midnight.setHours(24, 0, 0, 0)
    const refresh = () => setToday(localDate(new Date()))
    const timeout = window.setTimeout(refresh, midnight.getTime() - now.getTime())
    window.addEventListener('focus', refresh)
    return () => {
      window.clearTimeout(timeout)
      window.removeEventListener('focus', refresh)
    }
  }, [today])
  const preparation = selectPreparation(startDate, today)
  const mission = selectMission(preparation?.current?.subjectIds ?? [])

  return (
    <div className={styles.dashboard}>
      <h1>Dashboard</h1>
      <PreparationOverview preparation={preparation} today={today} onSave={setStartDate} />
      <TodaysMission mission={mission} hasActiveWeek={Boolean(preparation?.current)} />
      <LearningProgress />
      <EngineeringMastery />
      <RoadmapOverview preparation={preparation} />
      <InterviewReadiness />
    </div>
  )
}
