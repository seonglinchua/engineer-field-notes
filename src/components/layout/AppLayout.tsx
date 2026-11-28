import { BookOpen, CodeXml, House, MessageSquare, RotateCw, SquarePen } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { matchPath, NavLink, useLocation, useNavigationType } from 'react-router'
import { ThemeToggle } from './ThemeToggle'
import styles from './AppLayout.module.css'

const navigation = [
  { to: '/', label: 'Dashboard', icon: House },
  { to: '/learn', label: 'Learn', icon: BookOpen },
  { to: '/practice', label: 'Practice', icon: CodeXml },
  { to: '/review', label: 'Review', icon: RotateCw },
  { to: '/interview', label: 'Interview', icon: MessageSquare },
  { to: '/journal', label: 'Journal', icon: SquarePen },
]

export function AppLayout({ children }: { children: ReactNode }) {
  const { hash, key, pathname } = useLocation()
  const navigationType = useNavigationType()
  const previousPath = useRef(pathname)
  const main = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const [openLocation, setOpenLocation] = useState<string | null>(null)
  const isMenuOpen = openLocation === key
  const pageTitle = navigation.find(({ to }) => matchPath({ path: to, end: to !== '/learn' }, pathname))?.label
    ?? 'Page not found'

  useEffect(() => {
    document.title = `${pageTitle} | Engineer Field Notes`
    if (previousPath.current !== pathname) {
      setOpenLocation(null)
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
          <BookOpen aria-hidden="true" strokeWidth={1.6} />
          Engineer Field Notes
        </span>
        <div className={styles.headerTools}>
          <span className={styles.subtitle}>C# / .NET Interview Prep</span>
          <ThemeToggle />
        </div>
      </header>
      <aside className={styles.sidebar} onKeyDown={(event) => {
        if (event.key !== 'Escape' || !isMenuOpen || !menuButton.current?.getClientRects().length) return
        event.preventDefault()
        setOpenLocation(null)
        menuButton.current.focus()
      }}>
        <div className={styles.menuBar}>
          <button type="button" ref={menuButton} className={styles.menuButton}
            aria-expanded={isMenuOpen} aria-controls="primary-navigation"
            onClick={() => setOpenLocation(isMenuOpen ? null : key)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"
              fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d={isMenuOpen ? 'm6 6 12 12M18 6 6 18' : 'M4 6h16M4 12h16M4 18h16'} />
            </svg>
            Menu
          </button>
          <span>{pageTitle}</span>
        </div>
        <nav id="primary-navigation" className={styles.primaryNav} aria-label="Primary" data-open={isMenuOpen}>
          <ul className={styles.links} role="list">
            {navigation.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink to={to} end={to !== '/learn'} onClick={(event) => {
                  if (!isMenuOpen || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
                  setOpenLocation(null)
                  if (to === pathname) menuButton.current?.focus()
                }}>
                  <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
                  {label}
                </NavLink>
              </li>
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
