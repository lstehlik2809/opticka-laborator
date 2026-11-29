import { useId, useRef, useState } from 'react'
import { FOCAL_LENGTH, MEDIA, OBJECT_HEIGHT, principalRays, solveImage, solvePeriscope, solvePlaneMirror, solveRefraction } from './optics.mjs'
import { APERTURE_HEIGHT, FocalDiagram, imageFits, PERISCOPE_EYE, PeriscopeDiagram, PLANE_EYE, PlaneDiagram, RefractionDiagram } from './OpticsDiagram.jsx'
import OpticsTheory from './OpticsTheory.jsx'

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

function RefractionControls({ angle, setAngle, from, setFrom, to, setTo, criticalAngle }) {
  return (
    <>
      <div className="medium-controls">
        <MediaSelect label="Odkud" value={from} onChange={setFrom} />
        <MediaSelect label="Kam" value={to} onChange={setTo} />
      </div>
      <Slider label="Úhel dopadu od kolmice" value={angle} display={deg(angle)} min={0} max={85} step={0.1} start="0°" end="85°" onChange={setAngle} />
      {criticalAngle !== null && <button className="lab-small-button" type="button" onClick={() => setAngle(criticalAngle)}>Nastavit mezní úhel</button>}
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
  if (type !== 'converging' && type !== 'concave') return null

  const second = type === 'concave' ? 'S' : '2F'
  if (distance < FOCAL_LENGTH) return 'Předmět je mezi pomůckou a ohniskem F.'
  if (distance === FOCAL_LENGTH) return 'Předmět je v ohnisku F.'
  if (distance < 2 * FOCAL_LENGTH) return `Předmět je mezi F a ${second}.`
  if (distance === 2 * FOCAL_LENGTH) return `Předmět je v bodě ${second}.`
  return `Předmět je dál než ${second}.`
}

function getExperiment({ topic, lens, mirror, lensDistance, mirrorDistance, angle, from, to, tilt }) {
  if (topic === 'refraction') {
    const input = MEDIA[from]
    const output = MEDIA[to]
    const result = solveRefraction(input.index, output.index, angle)
    const status = refractionStatus(angle, result)

    return {
      name: 'Lom světla na rozhraní',
      status,
      criticalAngle: result.criticalAngle,
      diagram: <RefractionDiagram angle={angle} input={input} output={output} result={result} label={`${input.label} → ${output.label}, úhel dopadu ${deg(angle)}. ${status.title}. ${status.facts.join('. ')}.`} />,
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
      diagram: <PeriscopeDiagram tilt={tilt} result={result} label={`${status.title}. Paprsek od lodi se odrazí ve dvou zrcadlech. ${status.facts.join('. ')}.`} />,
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
      diagram: <PlaneDiagram distance={distance} result={result} label={`${device.intro} ${status.title} je ${status.facts.join(', ')}.`} />,
      legend: [['mint', 'paprsek do oka'], ['yellow', 'druhý paprsek'], ['dash', 'prodloužení paprsku']],
      note: `Úhel dopadu i odrazu paprsku do oka je ${deg(result.angle)}. Oba úhly měříme od kolmice k zrcadlu. Zdánlivý obraz leží stejně daleko za zrcadlem, jako leží předmět před ním.`,
    }
  }

  const focalLength = type === 'diverging' || type === 'convex' ? -FOCAL_LENGTH : FOCAL_LENGTH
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
    diagram: <FocalDiagram type={type} distance={distance} focalLength={focalLength} result={result} label={`${device.intro} ${status.title}. ${status.facts.join(', ')}.`} />,
    legend,
    note: topic === 'mirror' ? 'F je ohnisko, V vrchol zrcadla. Střed křivosti S leží od vrcholu dvakrát dál než F.' : 'F značí ohnisko. Značka 2F leží ve dvojnásobné ohniskové vzdálenosti.',
    position: objectPosition(type, distance),
    apertureNote: hasFocalRay ? null : 'Paprsek vedený přes F v této poloze míjí pomůcku.',
  }
}

export default function OpticsLab({ onPractice }) {
  const [topic, setTopic] = useState('lens')
  const [lens, setLens] = useState('converging')
  const [mirror, setMirror] = useState('plane')
  const [lensDistance, setLensDistance] = useState(50)
  const [mirrorDistance, setMirrorDistance] = useState(50)
  const [angle, setAngle] = useState(40)
  const [from, setFrom] = useState('air')
  const [to, setTo] = useState('water')
  const [tilt, setTilt] = useState(0)
  const instrument = useRef(null)
  const experiment = getExperiment({ topic, lens, mirror, lensDistance, mirrorDistance, angle, from, to, tilt })
  const selectedDevice = topic === 'lens' ? lens : mirror
  const lessonKey = topic === 'lens' || topic === 'mirror' ? selectedDevice : topic

  function showReflection() {
    setFrom('glass')
    setTo('air')
    setAngle(55)
  }

  function tryTheoryExample(example) {
    switch (topic) {
      case 'lens':
        setLensDistance(example)
        break
      case 'mirror':
        setMirrorDistance(example)
        break
      case 'refraction':
        setFrom(example.from)
        setTo(example.to)
        setAngle(example.angle)
        break
      case 'periscope':
        setTilt(example - 45)
        break
    }
    instrument.current.scrollIntoView({ block: 'start' })
    instrument.current.focus({ preventScroll: true })
  }

  return (
    <>
      <section className="hero" aria-labelledby="lab-title">
        <p className="hero-kicker">Optická laboratoř</p>
        <h1 id="lab-title">Světlo v pohybu<span>.</span></h1>
        <p>Pohni předmětem nebo změň úhel paprsku. Sleduj, kde vznikne obraz a kudy světlo pokračuje.</p>
      </section>

      <section className="lab-workspace" aria-label="Zkoumání světla">
        <Selector label="Optická pomůcka" options={TOPICS} value={topic} onChange={setTopic} topics />
        <div className="lab-columns">
          <div className="instrument" role="region" aria-labelledby="instrument-title" tabIndex={-1} ref={instrument}>
            <div className="instrument-header">
              <h2 id="instrument-title">{experiment.name}</h2>
              <span><span className="instrument-dot" />Nákres paprsků</span>
            </div>
            {experiment.diagram}
            <Legend items={experiment.legend} />
            <div className="instrument-result" aria-live="polite" aria-atomic="true">
              <strong>{experiment.status.title}</strong>
              <span>{experiment.status.facts.join(' · ')}</span>
            </div>
          </div>

          <section className="lab-controls" aria-labelledby="lab-controls-title">
            <h2 className="lab-control-heading" id="lab-controls-title">Nastavení</h2>

            {topic === 'lens' && <Selector label="Typ čočky" options={LENSES} value={lens} onChange={setLens} />}
            {topic === 'mirror' && <Selector label="Typ zrcadla" options={MIRRORS} value={mirror} onChange={setMirror} />}

            {topic === 'lens' && <Slider label="Vzdálenost předmětu" value={lensDistance} display={cm(lensDistance)} min={8} max={70} start="8 cm" end="70 cm" onChange={setLensDistance} />}
            {topic === 'mirror' && <Slider label="Vzdálenost předmětu" value={mirrorDistance} display={cm(mirrorDistance)} min={8} max={70} start="8 cm" end="70 cm" onChange={setMirrorDistance} />}
            {topic === 'refraction' && <RefractionControls angle={angle} from={from} to={to} setAngle={setAngle} setFrom={setFrom} setTo={setTo} criticalAngle={experiment.criticalAngle} />}
            {topic === 'periscope' && <Slider label="Sklon spodního zrcadla" value={tilt + 45} display={deg(tilt + 45)} min={25} max={65} start="25°" end="65°" onChange={(value) => setTilt(value - 45)} />}

            {(topic === 'lens' || topic === 'mirror') && <p className="device-note">{DEVICES[selectedDevice].intro}</p>}
            {experiment.position && <p className="device-position">{experiment.position}</p>}
            {topic === 'lens' && <Challenge action="Nastavit na 12 cm" onClick={() => setLensDistance(12)}>Přibliž předmět k čočce. Jak se změní velikost a orientace obrazu?</Challenge>}
            {topic === 'mirror' && <Challenge action="Nastavit duté zrcadlo" onClick={() => { setMirror('concave'); setMirrorDistance(40) }}>Najdi na dutém zrcadle polohu, kde je obraz stejně velký jako předmět. Napoví značka S.</Challenge>}
            {topic === 'refraction' && <Challenge action="Nastavit sklo → vzduch" onClick={showReflection}>Pusť paprsek ze skla do vzduchu. Zkus najít úhel, kdy už paprsek rozhraním neprojde.</Challenge>}
            {topic === 'periscope' && <Challenge action="Pootočit spodní zrcadlo" onClick={() => setTilt(tilt === 12 ? 0 : 12)}>Pootoč spodní zrcadlo. Pak najdi sklon, při kterém světlo znovu dorazí do oka.</Challenge>}
            <a className="theory-jump" href="#teorie-optiky">Jak to funguje? <span aria-hidden="true">↓</span></a>
          </section>
        </div>

        <div className="lab-notes">
          <p>{experiment.note}{experiment.apertureNote && ` ${experiment.apertureNote}`}</p>
          {(topic === 'lens' || (topic === 'mirror' && mirror !== 'plane')) && <p>Model předpokládá tenkou čočku nebo paprsky blízko osy zrcadla. Ohnisková vzdálenost má velikost 20 cm.</p>}
        </div>
        <OpticsTheory lessonKey={lessonKey} onTry={tryTheoryExample} />
      </section>

      <div className="lab-next">
        <p>Už umíš předpovědět, co paprsky udělají?</p>
        <button type="button" onClick={onPractice}>Procvičovat bez počítání<LabIcon type="arrow" size={18} /></button>
      </div>
    </>
  )
}
