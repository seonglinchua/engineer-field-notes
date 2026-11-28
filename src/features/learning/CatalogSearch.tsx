import { Search } from 'lucide-react'
import { useRef } from 'react'
import { Link, useSearchParams } from 'react-router'
import controls from '../../components/ui/Controls.module.css'
import { searchCatalog } from './searchCatalog'
import styles from './LearnPage.module.css'

export function CatalogSearch() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const input = useRef<HTMLInputElement>(null)
  const searching = query.trim().length > 0
  const results = searchCatalog(query)

  function update(value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set('q', value)
    else next.delete('q')
    setParams(next, { replace: true, preventScrollReset: true })
  }

  return (
    <>
      <form role="search" aria-label="Learn catalog" className={styles.search} onSubmit={(event) => event.preventDefault()}>
        <label htmlFor="catalog-query">Search Learn</label>
        <div className={styles.searchControls}>
          <div className={styles.searchField}>
            <Search size={18} aria-hidden="true" />
            <input id="catalog-query" ref={input} type="search" value={query}
              placeholder="Try SQL, LINQ, or system design"
              onChange={(event) => update(event.target.value)} />
          </div>
          {query && <button type="button" className={controls.button} onClick={() => {
            input.current?.focus()
            update('')
          }}>Clear search</button>}
        </div>
        <p role="status" className={styles.meta}>
          {searching && (results.length ? `${results.length} ${results.length === 1 ? 'result' : 'results'}` : 'No matches. Try a different lesson, subject, or domain name.')}
        </p>
      </form>
      {searching && results.length > 0 && (
        <section className={styles.section} aria-labelledby="catalog-results">
          <h2 id="catalog-results">Search results</h2>
          <ul className={styles.cards} role="list">
            {results.map(({ to, title, type, context }) => (
              <li className={styles.card} key={to}>
                <h3><Link to={to}>{title}</Link></h3>
                <p className={styles.meta}>{type}{context && ` · ${context}`}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
