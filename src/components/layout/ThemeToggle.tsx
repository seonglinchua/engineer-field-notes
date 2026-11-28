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
    <button className={styles.themeToggle} type="button" onClick={toggle}>
      {nextTheme === 'dark' ? 'Switch to dark mode' : 'Switch to light mode'}
    </button>
  )
}
