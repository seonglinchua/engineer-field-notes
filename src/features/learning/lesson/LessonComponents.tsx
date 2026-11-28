import { useId, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Link } from 'react-router'
import type {
  CodeExample, InterviewQuestion as Question, KnowledgeCheck as Check, LearningResource,
  Lesson, PracticalExercise as Exercise, TechnicalDiagram as Diagram,
} from '../../../types/lesson'
import styles from './LessonPage.module.css'

export function lessonUrl(lesson: Lesson) {
  return `/learn/subjects/${lesson.subjectId}/lessons/${lesson.id}`
}

export function LessonHeader({ lesson }: { lesson: Lesson }) {
  const { min, max } = lesson.durationMinutes
  return (
    <header>
      <h1>{lesson.title}</h1>
      <p>{lesson.summary}</p>
      <p className={styles.meta}>{lesson.difficulty} · {min === max ? min : `${min}–${max}`} minutes</p>
    </header>
  )
}

export function LessonNavigation({ entries }: { entries: readonly { id: string; title: string }[] }) {
  return (
    <nav aria-label="On this page" className={styles.contents}>
      <h2>On this page</h2>
      <ol>{entries.map(({ id, title }) => <li key={id}><Link to={{ hash: `#${id}` }}>{title}</Link></li>)}</ol>
    </nav>
  )
}

export function LessonPager({ subjectUrl, previous, next }: {
  subjectUrl: string; previous?: Lesson; next?: Lesson
}) {
  return (
    <nav aria-label="Lesson navigation" className={styles.pager}>
      <Link to={subjectUrl}>Back to subject</Link>
      {previous && <Link to={lessonUrl(previous)}>Previous lesson — {previous.title}</Link>}
      {next && <Link to={lessonUrl(next)}>Next lesson — {next.title}</Link>}
    </nav>
  )
}

export function ConceptExplanation({ paragraphs }: { paragraphs: readonly string[] }) {
  return paragraphs.map((text) => <p key={text}>{text}</p>)
}

export function CodeBlock({ code, label }: { code: string; label: string }) {
  const [feedback, setFeedback] = useState('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setFeedback('Code copied.')
    } catch {
      setFeedback('Copy unavailable. Select the code to copy it manually.')
    }
  }

  return (
    <div className={styles.codeBlock}>
      <div className={styles.codeToolbar}>
        <span>C#</span>
        <button type="button" aria-label={`Copy code for ${label}`} onClick={copy}>Copy code</button>
      </div>
      <pre tabIndex={0} aria-label={`C# code for ${label}`}><code>{code}</code></pre>
      <div role="status" className={feedback ? styles.copyFeedback : styles.srOnly}>{feedback}</div>
    </div>
  )
}

export function Example({ example }: { example: CodeExample }) {
  return (
    <div className={styles.entry}>
      <h3>{example.title}</h3>
      <p>{example.explanation}</p>
      {example.language === 'Text' ? <p>{example.code}</p> : <CodeBlock code={example.code} label={example.title} />}
      {example.language === 'Text' ? <p><strong>Expected outcome.</strong> {example.expectedOutput}</p> : (
        <>
          <p><strong>Expected output</strong></p>
          <pre className={styles.output} tabIndex={0} aria-label={`Expected output for ${example.title}`}>{example.expectedOutput}</pre>
        </>
      )}
      <p><strong>Why it happens.</strong> {example.reasoning}</p>
      <p><strong>Interview follow-ups</strong></p>
      <ul>{example.followUps.map((question) => <li key={question}>{question}</li>)}</ul>
    </div>
  )
}

export function TechnicalDiagram({ diagram }: { diagram: Diagram }) {
  const captionId = useId()
  const descriptionId = useId()

  return (
    <figure className={styles.diagram} aria-labelledby={captionId} aria-describedby={descriptionId}>
      <figcaption id={captionId}>{diagram.title}</figcaption>
      {diagram.kind === 'illustration' ? (
        <img className={styles.illustration} src={`${import.meta.env.BASE_URL}${diagram.asset}`}
          alt={diagram.alt} width={diagram.width} height={diagram.height} loading="lazy" />
      ) : diagram.kind === 'comparison' ? (
        <dl className={styles.comparison}>
          {diagram.panels.map(({ label, detail }) => (
            <div key={label}><dt>{label}</dt><dd>{detail}</dd></div>
          ))}
        </dl>
      ) : (
        <ol className={diagram.kind === 'flow' ? styles.flow : styles.timeline}>
          {diagram.rows.map((row, index) => (
            <li key={row}>
              <span>{row}</span>
              {diagram.kind === 'flow' && index < diagram.rows.length - 1 &&
                <span aria-hidden="true" className={styles.connector}>↓</span>}
            </li>
          ))}
        </ol>
      )}
      <p id={descriptionId}>{diagram.description}</p>
    </figure>
  )
}

export function EnterpriseExample({ paragraphs }: { paragraphs: readonly string[] }) {
  return <ConceptExplanation paragraphs={paragraphs} />
}

export function CommonMistakes({ items }: {
  items: readonly { claim: string; correction: string }[]
}) {
  return (
    <dl className={styles.mistakes}>
      {items.map(({ claim, correction }) => (
        <div key={claim}><dt>{claim}</dt><dd>{correction}</dd></div>
      ))}
    </dl>
  )
}

export function InterviewQuestion({ item }: { item: Question }) {
  return (
    <div className={styles.entry}>
      <span className={styles.meta}>{item.level}</span>
      <h3>{item.question}</h3>
      <details><summary>Show model answer</summary><KeyTakeaways items={item.answer} /></details>
    </div>
  )
}

export function PracticalExercise({ exercise }: { exercise: Exercise }) {
  const [revealed, setRevealed] = useState(false)
  const solutionId = useId()
  return (
    <>
      <ol>{exercise.prompts.map((prompt) => <li key={prompt}>{prompt}</li>)}</ol>
      {exercise.language === 'Text' ? <p>{exercise.code}</p> : <CodeBlock code={exercise.code} label="the debugging exercise" />}
      <button type="button" aria-expanded={revealed} aria-controls={solutionId}
        onClick={() => setRevealed((open) => !open)}>
        {revealed ? 'Hide reference solution' : 'Reveal reference solution'}
      </button>
      <div id={solutionId} hidden={!revealed}>{revealed && <KeyTakeaways items={exercise.solution} />}</div>
    </>
  )
}

export function KnowledgeCheck({ item, objective }: { item: Check; objective: string }) {
  const name = useId()
  const [selected, setSelected] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState<number | null>(null)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (selected !== null) setSubmitted(selected)
  }

  return (
    <form className={styles.check} onSubmit={submit}>
      <fieldset>
        <legend>{item.question}</legend>
        <p className={styles.meta}>Objective — {objective}</p>
        {item.options.map((option, index) => (
          <label key={option}>
            <input type="radio" name={name} checked={selected === index} onChange={() => {
              setSelected(index)
              setSubmitted(null)
            }} />
            {option}
          </label>
        ))}
        <button type="submit" disabled={selected === null}>Check answer</button>
      </fieldset>
      <div role="status">
        {submitted !== null && (
          <p>
            <strong>{submitted === item.correctIndex ? 'Correct.' : 'Incorrect.'}</strong>{' '}
            {submitted !== item.correctIndex && <>Correct answer: {item.options[item.correctIndex]}. </>}
            {item.explanation}
          </p>
        )}
      </div>
    </form>
  )
}

export function KeyTakeaways({ items }: { items: readonly string[] }) {
  return <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
}

export function FurtherReading({ resources }: { resources: readonly LearningResource[] }) {
  return <ul>{resources.map(({ title, url }) => <li key={url}>{url.startsWith('/') ? <Link to={url}>{title}</Link> : <a href={url}>{title}</a>}</li>)}</ul>
}

export function LessonSectionView({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className={styles.section} aria-labelledby={id}>
      <h2 id={id} tabIndex={-1}>{title}</h2>
      {children}
    </section>
  )
}
