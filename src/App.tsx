import { Suspense, useEffect, useState } from 'react'
import { CALCULATORS, type CalculatorDef } from './calculators'
import { useStored } from './lib/useStored'

function useHashRoute(): string {
  const [hash, setHash] = useState(() => window.location.hash.replace(/^#\/?/, ''))
  useEffect(() => {
    const on = () => setHash(window.location.hash.replace(/^#\/?/, ''))
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return hash
}

const CATEGORIES: CalculatorDef['category'][] = ['Dose', 'Source', 'Survey', 'Reference']

export default function App() {
  const route = useHashRoute()
  const calc = CALCULATORS.find((c) => c.id === route)
  const [theme, setTheme] = useStored<'auto' | 'light' | 'dark'>('theme', 'auto')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    document.title = calc ? `${calc.title} · RadCalc Pro` : 'RadCalc Pro'
    window.scrollTo(0, 0)
  }, [calc])

  const nextTheme = theme === 'auto' ? 'dark' : theme === 'dark' ? 'light' : 'auto'

  return (
    <div className="app">
      <header className="topbar">
        {calc ? (
          <a className="back" href="#home" aria-label="Back to all calculators">‹</a>
        ) : (
          <span className="logo" aria-hidden>☢</span>
        )}
        <h1>{calc ? calc.title : 'RadCalc Pro'}</h1>
        <button className="theme" type="button" onClick={() => setTheme(nextTheme)} aria-label={`Theme: ${theme}. Switch to ${nextTheme}`}>
          {theme === 'auto' ? '◐' : theme === 'dark' ? '☾' : '☀'}
        </button>
      </header>

      <main>
        {calc ? (
          <div className="calc" key={calc.id}>
            <Suspense fallback={<p className="note">Loading…</p>}>
              <calc.component />
            </Suspense>
          </div>
        ) : (
          <>
            <p className="intro">Field calculations for radiation risk assessment. Works offline.</p>
            {CATEGORIES.map((cat) => (
              <section key={cat}>
                <h2 className="cat">{cat}</h2>
                <ul className="grid">
                  {CALCULATORS.filter((c) => c.category === cat).map((c) => (
                    <li key={c.id}>
                      <a className="card" href={`#${c.id}`}>
                        <span className="card-icon" aria-hidden>{c.icon}</span>
                        <span className="card-text">
                          <strong>{c.title}</strong>
                          <small>{c.description}</small>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            <p className="disclaimer">
              Results are estimates to support — not replace — a radiation protection assessment by a competent person.
              Library data are typical reference values; verify against approved data and confirm with measurement.
            </p>
          </>
        )}
      </main>
    </div>
  )
}
