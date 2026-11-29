import { useRef, useState } from 'react'
import OpticsLab from './OpticsLab.jsx'
import Practice from './Practice.jsx'

const STEPS = [
  { id: 'explore', label: 'Zkoumej' },
  { id: 'qualitative', label: 'Procvičuj' },
  { id: 'calculation', label: 'Počítej' },
]

function BrandMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 3c-3 3.2-4.5 7-4.5 11S11 21.8 14 25c3-3.2 4.5-7 4.5-11S17 6.2 14 3Z" stroke="#83edce" strokeWidth="1.4" />
      <path d="M4 10h6m8 0 6 4m-20 4h6m8 0 6-4" stroke="#ffcb80" strokeWidth="1.35" />
    </svg>
  )
}

export default function App() {
  const [view, setView] = useState('explore')
  const content = useRef(null)

  function navigate(next) {
    if (view === next) return
    setView(next)
    window.scrollTo(0, 0)
    content.current.focus({ preventScroll: true })
  }

  return (
    <>
      <a href="#obsah" className="skip-link">Přeskočit na obsah</a>
      <header className="site-header">
        <div className="header-inner">
          <button className="site-brand" type="button" onClick={() => navigate('explore')} aria-label="Optika, úvodní laboratoř">
            <span className="brand-mark"><BrandMark /></span>
            <span>Optika</span>
          </button>
          <nav className="site-nav" aria-label="Postup výuky">
            {STEPS.map((step) => (
              <button key={step.id} type="button" onClick={() => navigate(step.id)} aria-current={view === step.id ? 'step' : undefined}>
                {step.label}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="page-content" id="obsah" ref={content} tabIndex={-1}>
        <div hidden={view !== 'explore'}><OpticsLab onPractice={() => navigate('qualitative')} /></div>
        {view === 'qualitative' && <Practice mode="qualitative" />}
        {view === 'calculation' && <Practice mode="calculation" />}
      </main>
    </>
  )
}
