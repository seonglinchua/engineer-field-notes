import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { matchPath, NavLink, useLocation, useNavigationType } from 'react-router'
import { ThemeToggle } from './ThemeToggle'
import styles from './AppLayout.module.css'

const navigation = [
  { to: '/', label: 'Dashboard' },
  { to: '/learn', label: 'Learn' },
  { to: '/practice', label: 'Practice' },
  { to: '/review', label: 'Review' },
  { to: '/interview', label: 'Interview' },
  { to: '/journal', label: 'Journal' },
]

export function AppLayout({ children }: { children: ReactNode }) {
  const { hash, pathname } = useLocation()
  const navigationType = useNavigationType()
  const previousPath = useRef(pathname)
  const main = useRef<HTMLElement>(null)
  const pageTitle = navigation.find(({ to }) => matchPath({ path: to, end: to !== '/learn' }, pathname))?.label
    ?? 'Page not found'

  useEffect(() => {
    document.title = `${pageTitle} | Engineer Field Notes`
    if (previousPath.current !== pathname) {
      main.current?.focus({ preventScroll: true })
      if (!hash && navigationType !== 'POP' && window.scrollY !== 0) window.scrollTo(0, 0)
      previousPath.current = pathname
    }
  }, [hash, navigationType, pageTitle, pathname])

  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#main-content" onClick={(event) => {
        event.preventDefault()
        main.current?.focus()
      }}>Skip to main content</a>
      <header className={styles.header}>
        <span className={styles.brand}>
          <img src={`${import.meta.env.BASE_URL}field-notebook.svg`} alt="" width="24" height="24" />
          Engineer Field Notes
        </span>
        <div className={styles.headerTools}>
          <span className={styles.subtitle}>C# / .NET Interview Prep</span>
          <ThemeToggle />
        </div>
      </header>
      <aside className={styles.sidebar}>
        <nav aria-label="Primary">
          <ul className={styles.links} role="list">
            {navigation.map(({ to, label }) => (
              <li key={to}><NavLink to={to} end={to !== '/learn'}>{label}</NavLink></li>
            ))}
          </ul>
        </nav>
      </aside>
      <main ref={main} id="main-content" className={styles.main} tabIndex={-1}>
        {children}
      </main>
    </div>
  )
}
