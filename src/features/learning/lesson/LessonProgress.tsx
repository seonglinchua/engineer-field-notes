import { useEffect, useRef, useState } from 'react'
import { lessonProgressPrefix, saveLessonProgress } from '../../../lib/lessonProgress'
import type { Lesson } from '../../../types/lesson'
import styles from './LessonPage.module.css'

export function LessonProgress({ lesson }: { lesson: Lesson }) {
  const [status, setStatus] = useState<'loading' | 'started' | 'completed' | 'unavailable'>('loading')
  const [saveFailed, setSaveFailed] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const feedback = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    function sync() {
      const result = saveLessonProgress(lesson)
      setStatus(result ? result.completed ? 'completed' : 'started' : 'unavailable')
    }
    function onStorage(event: StorageEvent) {
      if (event.key === null || event.key.startsWith(lessonProgressPrefix)) sync()
    }
    sync()
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [lesson])

  function complete() {
    const result = saveLessonProgress(lesson, true)
    setSaveFailed(!result)
    if (result?.completed) {
      if (document.activeElement === button.current) feedback.current?.focus()
      setStatus('completed')
    }
  }

  return (
    <section className={styles.section} aria-labelledby="lesson-progress">
      <h2 id="lesson-progress">Lesson progress</h2>
      <p ref={feedback} role="status" tabIndex={-1}>
        {status === 'completed' ? 'Lesson completed.' :
          status === 'unavailable' || saveFailed ? 'Lesson progress could not be saved. Try again.' :
          status === 'started' ? 'Lesson started. Mark it complete when you finish.' : 'Checking lesson progress…'}
      </p>
      {status !== 'completed' && status !== 'loading' && (
        <p><button ref={button} type="button" onClick={complete}>Mark complete</button></p>
      )}
    </section>
  )
}
