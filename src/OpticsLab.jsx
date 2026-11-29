import { useId, useLayoutEffect, useRef, useState } from 'react'
import { FOCAL_LENGTH, MEDIA, OBJECT_HEIGHT, principalRays, solveImage, solvePeriscope, solvePlaneMirror, solveRefraction } from './optics.mjs'
import { APERTURE_HEIGHT, FocalDiagram, imageFits, PERISCOPE_EYE, PeriscopeDiagram, PLANE_EYE, PlaneDiagram, RefractionDiagram } from './OpticsDiagram.jsx'
import OpticsTheory, { getConceptDefinition } from './OpticsTheory.jsx'

const TOPICS = [
  { id: 'lens', label: 'Čočky' },
  { id: 'mirror', label: 'Zrcadla' },
  { id: 'refraction', label: 'Lom světla' },
  { id: 'periscope', label: 'Periskop' },
]

const LENSES = [
  { id: 'converging', label: 'Spojka' },
  { id: 'diverging', label: 'Rozptylka' },
]

const MIRRORS = [
  { id: 'plane', label: 'Rovinné' },
  { id: 'concave', label: 'Duté' },
  { id: 'convex', label: 'Vypuklé' },
]

const DEVICES = {
  converging: { name: 'Spojná čočka', intro: 'Spojka soustředí rovnoběžné paprsky do ohniska F za čočkou.' },
  diverging: { name: 'Rozptylná čočka', intro: 'Rovnoběžné paprsky se za rozptylkou rozbíhají, jako by vycházely z ohniska F před ní.' },
  plane: { name: 'Rovinné zrcadlo', intro: 'Oko zachytí odražený paprsek. Jeho prodloužení ukazuje místo za zrcadlem, odkud paprsek zdánlivě přichází.' },
  concave: { name: 'Duté zrcadlo', intro: 'Duté zrcadlo odráží rovnoběžné paprsky do ohniska F před zrcadlem.' },
  convex: { name: 'Vypuklé zrcadlo', intro: 'Odražené paprsky se rozbíhají, jako by vycházely z ohniska F za zrcadlem.' },
}

const REFLECTION_PRESET = { from: 'glass', to: 'air', angle: 55 }

const number = new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 1 })
const opticalIndex = new Intl.NumberFormat('cs-CZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const cm = (value) => `${number.format(value)} cm`
const deg = (value) => `${number.format(value)}°`

export function LabIcon({ type, size = 24 }) {
  const paths = {
    lens: <><path d="M12 2c-2.5 2.8-4 6.1-4 10s1.5 7.2 4 10c2.5-2.8 4-6.1 4-10s-1.5-7.2-4-10Z" /><path d="M2 12h3m14 0h3" /></>,
    mirror: <><path d="M6 3c8 5 8 13 0 18m9-15 3-2m-1 7 4-1m-4 6 4 1m-6 2 3 2" /><path d="M2 12h7" /></>,
    refraction: <><path d="M2 12h20M5 3l7 9 4 9M12 2v4m0 11v5" /></>,
    periscope: <><path d="M3 5h10v11h8v4H9V9H3zM9 5l4 4m-4 7 4 4" /></>,
    arrow: <><path d="M4 12h15m-6-6 6 6-6 6" /></>,
    spark: <><path d="M12 2v6m0 8v6M2 12h6m8 0h6M5 5l3 3m8 8 3 3m0-14-3 3m-8 8-3 3" /></>,
  }

  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[type]}
    </svg>
  )
}

function Selector({ label, options, value, onChange, topics = false }) {
  return (
    <div className={topics ? 'topic-selector' : 'variant-selector'} role="group" aria-label={label}>
      {options.map((option) => (
        <button className={topics ? 'topic-button' : 'variant-button'} type="button" key={option.id} aria-pressed={value === option.id} onClick={() => onChange(option.id)}>
          {topics && <LabIcon type={option.id} />}
          <span>{option.label}</span>
        </button>
      ))}
    </div>
  )
}

function Slider({ label, value, display, min, max, step = 1, onChange, start, end }) {
  const id = useId()

  return (
    <div className="slider-control">
      <div className="slider-label">
        <label htmlFor={id}>{label}</label>
        <span className="control-value" aria-hidden="true">{display}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={display}
        style={{ '--range-progress': `${(value - min) / (max - min) * 100}%` }} onChange={(event) => onChange(Number(event.target.value))} />
      <div className="slider-endpoints" aria-hidden="true"><span>{start}</span><span>{end}</span></div>
    </div>
  )
}

function MediaSelect({ label, value, onChange }) {
  return (
    <label className="medium-control">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {Object.entries(MEDIA).map(([id, medium]) => (
          <option value={id} key={id}>{medium.label} · n = {opticalIndex.format(medium.index)}</option>
        ))}
      </select>
    </label>
  )
}

function Challenge({ children, action, onClick }) {
  return (
    <div className="lab-challenge">
      <div className="challenge-heading"><LabIcon type="spark" size={16} /><span>Zkus si</span></div>
      <p>{children}</p>
      <button type="button" onClick={onClick}>{action}<LabIcon type="arrow" size={15} /></button>
    </div>
  )
}

function Legend({ items }) {
  return (
    <ul className="diagram-legend" aria-label="Legenda nákresu">
      {items.map(([kind, label]) => (
        <li key={kind}><span className={`legend-mark legend-${kind}`} aria-hidden="true" />{label}</li>
      ))}
    </ul>
  )
}

function distanceFromOptic(result, reflected) {
  const position = reflected
    ? result.kind === 'real' ? 'před zrcadlem' : 'za zrcadlem'
    : result.kind === 'real' ? 'za čočkou' : 'před čočkou'

  return `${cm(Math.abs(result.distance))} ${position}`
}

function focalSummary(result, reflected) {
  if (result.kind === 'infinity') return { title: 'Obraz v nekonečnu', facts: ['Paprsky vycházejí rovnoběžně.'] }

  const magnitude = Math.abs(result.magnification)
  const size = Math.abs(magnitude - 1) < 1e-9 ? 'stejně velký' : magnitude > 1 ? 'zvětšený' : 'zmenšený'
  const location = `${distanceFromOptic(result, reflected)}${imageFits(result, reflected) ? '' : ' · mimo nákres'}`

  return {
    title: result.kind === 'real' ? 'Skutečný obraz' : 'Zdánlivý obraz',
    facts: [result.magnification < 0 ? 'převrácený' : 'vzpřímený', size, location],
  }
}

function RefractionControls({ angle, from, to, onChange, criticalAngle }) {
  return (
    <>
      <div className="medium-controls">
        <MediaSelect label="Odkud" value={from} onChange={(from) => onChange({ from })} />
        <MediaSelect label="Kam" value={to} onChange={(to) => onChange({ to })} />
      </div>
      <Slider label="Úhel dopadu od kolmice" value={angle} display={deg(angle)} min={0} max={85} step={0.1} start="0°" end="85°" onChange={(angle) => onChange({ angle })} />
      {criticalAngle !== null && <button className="lab-small-button" type="button" onClick={() => onChange({ angle: criticalAngle })}>Nastavit mezní úhel</button>}
    </>
  )
}

function deviceStatus(type, distance, result) {
  if (type === 'plane') return { title: 'Zdánlivý obraz', facts: ['vzpřímený', 'stejně velký', `${cm(distance)} za zrcadlem`] }
  return focalSummary(result, type === 'concave' || type === 'convex')
}

function refractionStatus(angle, result) {
  if (result.kind === 'total-reflection') return { title: 'Úplný odraz', facts: [`úhel odrazu ${deg(result.reflectedAngle)}`, `mezní úhel ${deg(result.criticalAngle)}`] }
  if (result.kind === 'critical') return { title: 'Mezní úhel', facts: ['paprsek se láme podél rozhraní', 'úhel lomu 90°'] }

  const difference = result.transmittedAngle - angle
  const direction = Math.abs(difference) < 1e-9 ? 'směr se nemění' : difference > 0 ? 'lom od kolmice' : 'lom ke kolmici'
  const facts = [`úhel lomu ${deg(result.transmittedAngle)}`]
  if (result.criticalAngle !== null) facts.push(`mezní úhel ${deg(result.criticalAngle)}`)
  return { title: direction.charAt(0).toUpperCase() + direction.slice(1), facts }
}

function objectPosition(type, distance) {
  if (type === 'diverging') {
    if (distance < FOCAL_LENGTH) return 'Předmět je mezi čočkou a předním ohniskem F.'
    if (distance === FOCAL_LENGTH) return 'Předmět je v předním ohnisku F. Paprsky se dál rozbíhají.'
    return 'Předmět je dál od čočky než přední ohnisko F.'
  }

  if (type !== 'converging' && type !== 'concave') return null

  const second = type === 'concave' ? 'S' : '2F'
  if (distance < FOCAL_LENGTH) return 'Předmět je mezi pomůckou a ohniskem F.'
  if (distance === FOCAL_LENGTH) return 'Předmět je v ohnisku F.'
  if (distance < 2 * FOCAL_LENGTH) return `Předmět je mezi F a ${second}.`
  if (distance === 2 * FOCAL_LENGTH) return `Předmět je v bodě ${second}.`
  return `Předmět je dál než ${second}.`
}

function getLessonKey({ topic, lens, mirror }) {
  if (topic === 'lens') return lens
  if (topic === 'mirror') return mirror
  return topic
}

function getFocalLength(type) {
  return type === 'diverging' || type === 'convex' ? -FOCAL_LENGTH : FOCAL_LENGTH
}

function getConceptPreset(settings, highlight) {
  if (highlight === 'real-image' || highlight === 'virtual-image') {
    const type = getLessonKey(settings)
    if (type === 'plane') return null

    const distanceKey = settings.topic === 'lens' ? 'lensDistance' : 'mirrorDistance'
    const result = solveImage(settings[distanceKey], getFocalLength(type))
    if (`${result.kind}-image` === highlight && imageFits(result, settings.topic === 'mirror')) return null

    const distance = highlight === 'real-image' ? 50 : 12
    return {
      changes: { [distanceKey]: distance },
      message: `Pro ukázku jsme nastavili předmět do vzdálenosti ${cm(distance)}.`,
    }
  }

  if (highlight !== 'refraction-angle' && highlight !== 'critical-angle' && highlight !== 'total-reflection') return null

  const result = solveRefraction(MEDIA[settings.from].index, MEDIA[settings.to].index, settings.angle)
  let changes
  if (highlight === 'refraction-angle') {
    if (result.transmittedAngle !== null && result.transmittedAngle > 0) return null
    changes = { angle: 30 }
  } else {
    const critical = highlight === 'critical-angle'
    if (result.kind === (critical ? 'critical' : 'total-reflection')) return null

    if (result.criticalAngle === null) {
      const { from, to, angle } = REFLECTION_PRESET
      changes = { from, to, angle: critical ? solveRefraction(MEDIA[from].index, MEDIA[to].index, 0).criticalAngle : angle }
    } else {
      changes = { angle: critical ? result.criticalAngle : Math.ceil(result.criticalAngle + 10) }
    }
  }

  const { from, to, angle } = { ...settings, ...changes }
  return {
    changes,
    message: `Pro ukázku jsme nastavili ${MEDIA[from].label.toLowerCase()} → ${MEDIA[to].label.toLowerCase()} při úhlu dopadu ${deg(angle)}.`,
  }
}

function revealDiagram(instrument) {
  instrument?.scrollIntoView({ block: 'start' })
  instrument?.focus({ preventScroll: true })
}

function viewportBottom(bounds, card) {
  const cardBounds = card?.getBoundingClientRect()
  if (cardBounds && bounds.left < cardBounds.right && bounds.right > cardBounds.left) return cardBounds.top
  return window.innerHeight
}

function fullyVisible(element, card) {
  if (!element) return false
  const bounds = element.getBoundingClientRect()
  return (bounds.width > 0 || bounds.height > 0) && bounds.top >= 0 && bounds.bottom <= viewportBottom(bounds, card)
}

function keepInView(element, card, previousTop) {
  if (!element) return

  const bounds = element.getBoundingClientRect()
  const gutter = 8
  const bottom = viewportBottom(bounds, card) - gutter
  if (bottom <= gutter) return

  // If the geometry cannot fit, keep its midpoint in view.
  const inset = bounds.height > bottom - gutter ? bounds.height / 2 : 0
  const height = inset ? 0 : bounds.height
  const desiredTop = (previousTop ?? bounds.top) + inset
  const visibleTop = Math.max(gutter, Math.min(desiredTop, bottom - height))
  const scroll = bounds.top + inset - visibleTop
  if (Math.abs(scroll) > 1) window.scrollBy(0, scroll)
}

function getExperiment({ topic, lens, mirror, lensDistance, mirrorDistance, angle, from, to, tilt, highlight }, onConceptSelect) {
  if (topic === 'refraction') {
    const input = MEDIA[from]
    const output = MEDIA[to]
    const result = solveRefraction(input.index, output.index, angle)
    const status = refractionStatus(angle, result)

    return {
      name: 'Lom světla na rozhraní',
      status,
      criticalAngle: result.criticalAngle,
      diagram: <RefractionDiagram angle={angle} input={input} output={output} result={result} highlight={highlight} onConceptSelect={onConceptSelect} label={`${input.label} → ${output.label}, úhel dopadu ${deg(angle)}. ${status.title}. ${status.facts.join('. ')}.`} />,
      legend: [['mint', 'dopadající paprsek'], ['yellow', result.kind === 'total-reflection' ? 'odražený paprsek' : 'lomený paprsek']],
      note: 'Úhly měříme od kolmice k rozhraní. Pokud část světla projde rozhraním, nákres sleduje lomený paprsek. Při přechodu do prostředí s menším indexem lomu nastane nad mezním úhlem úplný odraz.',
    }
  }

  if (topic === 'periscope') {
    const result = solvePeriscope(tilt, PERISCOPE_EYE.distance, PERISCOPE_EYE.aperture)
    const status = {
      title: result.reachesEye ? 'Loď je vidět' : 'Paprsek míjí oko',
      facts: [`spodní zrcadlo ${deg(45 + tilt)}`, `odchylka paprsku od vodorovného směru ${deg(Math.abs(result.outletAngle))}`],
    }

    return {
      name: 'Periskop ponorky',
      status,
      diagram: <PeriscopeDiagram tilt={tilt} result={result} highlight={highlight} onConceptSelect={onConceptSelect} label={`${status.title}. Paprsek od lodi se odrazí ve dvou zrcadlech. ${status.facts.join('. ')}.`} />,
      legend: [['mint', 'paprsek od lodi'], ['yellow', 'paprsek po druhém odrazu']],
      note: 'Dvě rovnoběžná zrcadla pod úhlem 45° svedou světlo od lodi dolů a pak vodorovně do oka.',
    }
  }

  const type = topic === 'lens' ? lens : mirror
  const distance = topic === 'lens' ? lensDistance : mirrorDistance
  const device = DEVICES[type]

  if (type === 'plane') {
    const result = solvePlaneMirror(distance, OBJECT_HEIGHT, PLANE_EYE.distance, PLANE_EYE.height)
    const status = deviceStatus(type, distance, result)

    return {
      name: device.name,
      status,
      diagram: <PlaneDiagram distance={distance} result={result} highlight={highlight} onConceptSelect={onConceptSelect} label={`${device.intro} ${status.title} je ${status.facts.join(', ')}.`} />,
      legend: [['mint', 'paprsek do oka'], ['yellow', 'druhý paprsek'], ['dash', 'prodloužení paprsku']],
      note: `Úhel dopadu i odrazu paprsku do oka je ${deg(result.angle)}. Oba úhly měříme od kolmice k zrcadlu. Zdánlivý obraz leží stejně daleko za zrcadlem, jako leží předmět před ním.`,
    }
  }

  const focalLength = getFocalLength(type)
  const result = solveImage(distance, focalLength)
  const status = deviceStatus(type, distance, result)
  const hasFocalRay = principalRays(distance, focalLength).some((ray) => ray.kind === 'focus' && Math.abs(ray.height) <= APERTURE_HEIGHT)
  const legend = [['mint', 'rovnoběžně s osou']]
  if (hasFocalRay) legend.push(['yellow', focalLength < 0 ? 'míří k F' : focalLength > distance ? 'směrem od F' : 'prochází F'])
  legend.push(['blue', topic === 'lens' ? 'středem čočky' : 'do vrcholu'])
  if (result.kind === 'virtual') legend.push(['dash', 'prodloužení paprsku'])

  return {
    name: device.name,
    status,
    diagram: <FocalDiagram type={type} distance={distance} focalLength={focalLength} result={result} highlight={highlight} onConceptSelect={onConceptSelect} label={`${device.intro} ${status.title}. ${status.facts.join(', ')}.`} />,
    legend,
    note: topic === 'mirror' ? 'F je ohnisko, V vrchol zrcadla. Střed křivosti S leží od vrcholu dvakrát dál než F.' : 'F značí ohnisko. Značka 2F leží ve dvojnásobné ohniskové vzdálenosti.',
    position: objectPosition(type, distance),
    apertureNote: hasFocalRay ? null : 'Paprsek vedený přes F v této poloze míjí pomůcku.',
  }
}

export default function OpticsLab({ onPractice }) {
  const [settings, setSettings] = useState({
    topic: 'lens',
    lens: 'converging',
    mirror: 'plane',
    lensDistance: 50,
    mirrorDistance: 50,
    angle: 40,
    from: 'air',
    to: 'water',
    tilt: 0,
    highlight: null,
    adjustment: '',
  })
  const instrument = useRef(null)
  const selectionCard = useRef(null)
  const labEnd = useRef(null)
  const activeDiagramTarget = useRef(null)
  const pendingReveal = useRef(null)
  const { topic, lens, mirror, angle, from, to, tilt, highlight, adjustment } = settings
  const lessonKey = getLessonKey(settings)
  const concept = getConceptDefinition(lessonKey, highlight)
  const hasConcept = Boolean(concept)
  const experiment = getExperiment(settings, selectConcept)
  const distanceKey = topic === 'lens' ? 'lensDistance' : 'mirrorDistance'

  useLayoutEffect(() => {
    if (!hasConcept) return

    const card = selectionCard.current
    const end = labEnd.current
    const reserveSpace = () => end.style.setProperty('--concept-card-height', `${card.getBoundingClientRect().height}px`)
    reserveSpace()
    const observer = new ResizeObserver(reserveSpace)
    observer.observe(card)
    return () => {
      observer.disconnect()
      end.style.removeProperty('--concept-card-height')
    }
  }, [hasConcept])

  useLayoutEffect(() => {
    const reveal = pendingReveal.current
    if (!reveal) return
    pendingReveal.current = null

    const card = selectionCard.current
    if (reveal.source) {
      if (reveal.source.isConnected) {
        keepInView(reveal.source, card, reveal.previousTop)
        if (reveal.restoreFocus) reveal.source.focus({ preventScroll: true })
      }
      return
    }
    if (reveal.dismissed) {
      focusVisibleLabControl()
      return
    }

    const target = diagramTarget()
    const geometry = instrument.current.querySelector('[data-highlight-target]') ?? target
    keepInView(geometry, card)
    if (reveal.theoryButton === document.activeElement && !fullyVisible(reveal.theoryButton, card)) {
      target?.focus({ preventScroll: true })
    }
  })

  function theoryButton(key = highlight) {
    return document.getElementById(`theory-concept-${key}`)
  }

  function diagramTarget() {
    const target = activeDiagramTarget.current
    if (target?.dataset.diagramConcept === highlight && instrument.current.contains(target)) return target
    return instrument.current.querySelector(`[data-diagram-concept="${highlight}"]`)
  }

  function updateSettings(changes) {
    setSettings((current) => {
      if (Object.entries(changes).every(([key, value]) => current[key] === value)) return current

      const next = { ...current, ...changes, adjustment: '' }
      if (getLessonKey(next) !== getLessonKey(current) || getConceptPreset(next, current.highlight)) next.highlight = null
      return next
    })
  }

  function selectConcept(key, source) {
    activeDiagramTarget.current = source ?? null
    pendingReveal.current = source
      ? { source, previousTop: source.getBoundingClientRect().top }
      : key === highlight ? null : { theoryButton: theoryButton(key) }

    setSettings((current) => {
      if (source) return { ...current, highlight: key, adjustment: current.highlight === key ? current.adjustment : '' }
      if (current.highlight === key) return { ...current, highlight: null, adjustment: '' }

      const preset = getConceptPreset(current, key)
      return { ...current, ...preset?.changes, highlight: key, adjustment: preset?.message ?? '' }
    })
  }

  function showInTheory() {
    const target = theoryButton()
    keepInView(target, selectionCard.current)
    target?.focus({ preventScroll: true })
  }

  function showInPlot() {
    const target = diagramTarget()
    keepInView(target, selectionCard.current)
    target?.focus({ preventScroll: true })
  }

  function focusVisibleLabControl() {
    const end = labEnd.current
    if (fullyVisible(end.querySelector('button'))) {
      end.focus({ preventScroll: true })
      return
    }

    const workspace = instrument.current.closest('.lab-workspace')
    const controls = workspace.querySelectorAll('button, a, select, input, summary, [data-diagram-concept]')
    const control = Array.from(controls).find((element) => fullyVisible(element))
    const fallback = control ?? Array.from(workspace.querySelectorAll('[tabindex="-1"]')).find((element) => {
      const { top, bottom } = element.getBoundingClientRect()
      return bottom > 0 && top < window.innerHeight
    }) ?? document.getElementById('lab-title')
    fallback?.focus({ preventScroll: true })
  }

  function dismissConcept() {
    const card = selectionCard.current
    const target = [diagramTarget(), theoryButton()].find((element) => fullyVisible(element, card))
    pendingReveal.current = target
      ? { source: target, previousTop: target.getBoundingClientRect().top, restoreFocus: true }
      : { dismissed: true }
    activeDiagramTarget.current = null
    setSettings((current) => ({ ...current, highlight: null, adjustment: '' }))
  }

  function tryTheoryExample(example) {
    switch (topic) {
      case 'lens':
      case 'mirror':
        updateSettings({ [distanceKey]: example })
        break
      case 'refraction':
        updateSettings(example)
        break
      case 'periscope':
        updateSettings({ tilt: example - 45 })
        break
    }
    requestAnimationFrame(() => revealDiagram(instrument.current))
  }

  return (
    <>
      <section className="hero" aria-labelledby="lab-title">
        <p className="hero-kicker">Optická laboratoř</p>
        <h1 id="lab-title" tabIndex={-1}>Světlo v pohybu<span>.</span></h1>
        <p>Pohni předmětem nebo změň úhel paprsku. Sleduj, kde vznikne obraz a kudy světlo pokračuje.</p>
      </section>

      <section className="lab-workspace" aria-label="Zkoumání světla">
        <Selector label="Optická pomůcka" options={TOPICS} value={topic} onChange={(topic) => updateSettings({ topic })} topics />
        <div className="lab-variants">
          {topic === 'lens' && <Selector label="Typ čočky" options={LENSES} value={lens} onChange={(lens) => updateSettings({ lens })} />}
          {topic === 'mirror' && <Selector label="Typ zrcadla" options={MIRRORS} value={mirror} onChange={(mirror) => updateSettings({ mirror })} />}
        </div>
        <OpticsTheory lessonKey={lessonKey} highlighted={highlight} concept={concept} adjustment={adjustment} onHighlight={selectConcept} onTry={tryTheoryExample} />

        <div className="lab-columns">
          <div id="nakres-optiky" className="instrument" role="region" aria-labelledby="instrument-title"
            aria-describedby={concept ? 'instrument-concept' : undefined} tabIndex={-1} ref={instrument}>
            <div className="instrument-header">
              <h2 id="instrument-title">{experiment.name}</h2>
              <a className="instrument-return" href="#teorie-optiky" hidden={hasConcept}>Zpět k výkladu <span aria-hidden="true">↑</span></a>
            </div>
            {experiment.diagram}
            <Legend items={experiment.legend} />
            <div className="instrument-result" aria-live="polite" aria-atomic="true">
              <strong>{experiment.status.title}</strong>
              <span>{experiment.status.facts.join(' · ')}</span>
            </div>
          </div>

          {concept && (
            <aside className="instrument-highlight" id="vybrany-pojem" ref={selectionCard} aria-label="Vybraný pojem">
              <p id="instrument-concept"><strong>{concept.label}.</strong> {concept.definition}{adjustment && <span>{adjustment}</span>}</p>
              <div className="instrument-highlight-actions">
                <button id="concept-show-theory" type="button" aria-label="Zobrazit ve výkladu" onClick={showInTheory}>Výklad <span aria-hidden="true">↑</span></button>
                <button id="concept-show-plot" type="button" aria-label="Zobrazit v nákresu" onClick={showInPlot}>Nákres <span aria-hidden="true">↓</span></button>
                <button id="concept-dismiss" type="button" aria-label="Zrušit výběr" title="Zrušit výběr" onClick={dismissConcept}>
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                    <path d="m4 4 8 8m0-8-8 8" />
                  </svg>
                </button>
              </div>
            </aside>
          )}

          <section className="lab-controls" aria-labelledby="lab-controls-title">
            <h2 className="lab-control-heading" id="lab-controls-title">Nastavení</h2>

            {(topic === 'lens' || topic === 'mirror') && <Slider label="Vzdálenost předmětu" value={settings[distanceKey]} display={cm(settings[distanceKey])}
              min={8} max={70} start="8 cm" end="70 cm" onChange={(distance) => updateSettings({ [distanceKey]: distance })} />}
            {topic === 'refraction' && <RefractionControls angle={angle} from={from} to={to} onChange={updateSettings} criticalAngle={experiment.criticalAngle} />}
            {topic === 'periscope' && <Slider label="Sklon spodního zrcadla" value={tilt + 45} display={deg(tilt + 45)} min={25} max={65} start="25°" end="65°" onChange={(value) => updateSettings({ tilt: value - 45 })} />}

            {experiment.position && <p className="device-position">{experiment.position}</p>}
            {topic === 'lens' && <Challenge action={`Nastavit do F (${cm(FOCAL_LENGTH)})`} onClick={() => updateSettings({ lensDistance: FOCAL_LENGTH })}>Nastav předmět do předního ohniska. Pak ho posuň o 1 cm na obě strany a porovnej, co se s obrazem stane u spojky a u rozptylky.</Challenge>}
            {topic === 'mirror' && <Challenge action="Nastavit duté zrcadlo" onClick={() => updateSettings({ mirror: 'concave', mirrorDistance: 40 })}>Najdi na dutém zrcadle polohu, kde je obraz stejně velký jako předmět. Napoví značka S.</Challenge>}
            {topic === 'refraction' && <Challenge action="Nastavit sklo → vzduch" onClick={() => updateSettings(REFLECTION_PRESET)}>Pusť paprsek ze skla do vzduchu. Zkus najít úhel, kdy už paprsek rozhraním neprojde.</Challenge>}
            {topic === 'periscope' && <Challenge action="Pootočit spodní zrcadlo" onClick={() => updateSettings({ tilt: tilt === 12 ? 0 : 12 })}>Pootoč spodní zrcadlo. Pak najdi sklon, při kterém světlo znovu dorazí do oka.</Challenge>}
          </section>
        </div>

        <div className="lab-notes">
          <p>{experiment.note}{experiment.apertureNote && ` ${experiment.apertureNote}`}</p>
          {(topic === 'lens' || (topic === 'mirror' && mirror !== 'plane')) && <p>Model předpokládá tenkou čočku nebo paprsky blízko osy zrcadla. Ohnisková vzdálenost má velikost 20 cm.</p>}
        </div>
      </section>

      <div className="lab-next" ref={labEnd} role="group" aria-labelledby="lab-next-prompt" tabIndex={-1}>
        <p id="lab-next-prompt">Už umíš předpovědět, co paprsky udělají?</p>
        <button type="button" onClick={onPractice}>Procvičovat bez počítání<LabIcon type="arrow" size={18} /></button>
      </div>
    </>
  )
}
