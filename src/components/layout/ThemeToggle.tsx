import { useLayoutEffect, useState } from 'react'
import styles from './AppLayout.module.css'

const preferenceKey = 'engineer-field-notes.theme'
type Theme = 'light' | 'dark'

function readTheme(): Theme {
  try {
    const preference = window.localStorage.getItem(preferenceKey)
    if (preference === 'light' || preference === 'dark') return preference
  } catch {
    // Theme switching still works for the current visit.
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeToggle() {
  const [theme, setTheme] = useState(readTheme)
  const nextTheme = theme === 'dark' ? 'light' : 'dark'
  const label = `Switch to ${nextTheme} mode`

  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    const color = getComputedStyle(root).getPropertyValue('--color-paper').trim()
    if (color) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color)
  }, [theme])

  function toggle() {
    setTheme(nextTheme)
    try {
      window.localStorage.setItem(preferenceKey, nextTheme)
    } catch {
      // Keep the selection in memory when persistence is blocked.
    }
  }

  return (
    <button className={styles.themeToggle} type="button" aria-label={label} title={label} onClick={toggle}>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"
        fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {nextTheme === 'dark' ? (
          <path d="M20.8 14.2A8.6 8.6 0 0 1 9.8 3.2a8.6 8.6 0 1 0 11 11Z" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19" />
          </>
        )}
      </svg>
    </button>
  )
}
