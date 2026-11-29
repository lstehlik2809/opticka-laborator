import { useId, useLayoutEffect, useRef, useState } from 'react'
import { diagramHeight, diagramWidth, drawPracticeDiagram } from './practiceDiagrams.js'
import { calculationExercises, checkNumber, qualitativeExercises } from './practiceExercises.mjs'
import './practice.css'

const practiceModes = {
  qualitative: { title: 'Procvičuj paprsky', exercises: qualitativeExercises },
  calculation: { title: 'Počítej s optikou', exercises: calculationExercises },
}

const letters = ['A', 'B', 'C']

function loadProgress(mode, exercises) {
  try {
    const progress = JSON.parse(sessionStorage.getItem(`optika:practice:${mode}`))
    return Array.isArray(progress) ? exercises.filter(({ id }) => progress.includes(id)).map(({ id }) => id) : []
  } catch {
    return []
  }
}

function saveProgress(mode, progress) {
  try {
    sessionStorage.setItem(`optika:practice:${mode}`, JSON.stringify(progress))
  } catch {
    // The current session can still show progress when browser storage is disabled.
  }
}

function Diagram({ exercise, stage, attemptedTarget, completedSteps, reveal, onSelectTarget }) {
  const canvas = useRef(null)

  useLayoutEffect(() => {
    const context = canvas.current.getContext('2d')
    if (context) drawPracticeDiagram(context, exercise, completedSteps, reveal)
  }, [exercise, completedSteps, reveal])

  return (
    <div className="practice-visual">
      <div className="practice-diagram">
        <canvas
          ref={canvas}
          width={diagramWidth * 2}
          height={diagramHeight * 2}
          role="img"
          aria-label={exercise.diagramLabel}
        />
        {stage?.targets.map((target, index) => (
          <button
            key={letters[index]}
            type="button"
            className={`practice-target${attemptedTarget === index ? ' practice-target--wrong' : ''}`}
            aria-label={`${letters[index]} · ${target.label}`}
            title={target.label}
            style={{
              left: `${target.point[0] / diagramWidth * 100}%`,
              top: `${target.point[1] / diagramHeight * 100}%`,
            }}
            onClick={() => onSelectTarget(index)}
          >
            {letters[index]}
          </button>
        ))}
      </div>
      {stage && (
        <ul className="practice-target-key" aria-hidden="true">
          {stage.targets.map(({ label }, index) => (
            <li key={letters[index]}><b>{letters[index]}</b> {label}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

function ChoiceOptions({ choices, value, done, inputId, onChange }) {
  return (
    <fieldset className="practice-options" disabled={done}>
      <legend className="practice-visually-hidden">Vyber odpověď</legend>
      {choices.map((choice, index) => (
        <label key={choice} className={`practice-option${done && value === index ? ' practice-option--correct' : ''}`}>
          <input type="radio" name={inputId} checked={value === index} onChange={() => onChange(index)} />
          <span className="practice-option-text">{choice}</span>
        </label>
      ))}
    </fieldset>
  )
}

function Feedback({ feedback, statusRef }) {
  return (
    <div className="practice-feedback-slot" role="status" aria-atomic="true" ref={statusRef} tabIndex={-1}>
      {feedback && (
        <div className={`practice-feedback practice-feedback--${feedback.type}`}>
          <strong>{feedback.title}</strong>
          <p>{feedback.text}</p>
        </div>
      )}
    </div>
  )
}

function PracticeTask({ exercise, index, total, done, headingRef, onSolved, onBack, onNext }) {
  const inputId = useId()
  const [choice, setChoice] = useState(done ? exercise.answer : null)
  const [rawNumber, setRawNumber] = useState(done && exercise.unit ? String(exercise.answer).replace('.', ',') : '')
  const [rayStep, setRayStep] = useState(done ? exercise.steps?.length ?? 0 : 0)
  const [attemptedTarget, setAttemptedTarget] = useState(null)
  const [hintOpen, setHintOpen] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const previouslyDone = useRef(done)
  const statusRef = useRef(null)
  const stage = exercise.steps?.[rayStep]
  const hint = Array.isArray(exercise.hint) ? exercise.hint[rayStep] : exercise.hint
  const finalFeedback = exercise.steps ? exercise.steps.at(-1).feedback : exercise.solution
  const currentFeedback = done ? { type: 'correct', title: 'Správně!', text: finalFeedback } : feedback

  useLayoutEffect(() => {
    if (done && !previouslyDone.current) statusRef.current.focus({ preventScroll: true })
    previouslyDone.current = done
  }, [done])

  function selectTarget(target) {
    if (target !== stage.answer) {
      setAttemptedTarget(target)
      setFeedback({
        type: 'wrong',
        title: 'Zkus jiný bod.',
        text: 'Sleduj, jak paprsek dopadá a jaké pravidlo pro něj platí. Pomůže ti nápověda.',
      })
      return
    }

    setAttemptedTarget(null)
    setHintOpen(false)
    setRayStep(rayStep + 1)
    setFeedback({ type: 'correct', title: 'Paprsek sedí.', text: stage.feedback })
    if (rayStep + 1 === exercise.steps.length) onSolved()
  }

  function checkAnswer(event) {
    event.preventDefault()
    if (done) return

    if (exercise.choices) {
      if (choice === exercise.answer) onSolved()
      else if (choice === null) {
        setFeedback({ type: 'wrong', title: 'Vyber odpověď.', text: 'Pak ji můžeš ověřit.' })
      } else {
        setFeedback({ type: 'wrong', title: 'Zkus to ještě jednou.', text: 'Vrať se k nákresu nebo otevři nápovědu.' })
      }
      return
    }

    switch (checkNumber(rawNumber, exercise)) {
      case 'correct':
        onSolved()
        break
      case 'empty':
        setFeedback({ type: 'wrong', title: 'Nejdřív zadej číslo.', text: 'Výsledek napiš do políčka pro odpověď.' })
        break
      case 'invalid':
        setFeedback({ type: 'wrong', title: 'Zkontroluj zápis.', text: 'Použij číslo, například 4 nebo 4,5.' })
        break
      default:
        setFeedback({ type: 'wrong', title: 'Ještě to nevychází.', text: 'Zkontroluj postup a jednotku. Pokud se zasekneš, otevři nápovědu.' })
    }
  }

  const hintControl = !done && (
    <>
      <button className="practice-button practice-button--quiet" type="button" aria-expanded={hintOpen} aria-controls={`${inputId}-hint`} onClick={() => setHintOpen(!hintOpen)}>
        {hintOpen ? 'Skrýt nápovědu' : 'Nápověda'}
      </button>
      <p className="practice-hint" id={`${inputId}-hint`} hidden={!hintOpen}>{hint}</p>
    </>
  )

  return (
    <article className="practice-card" aria-labelledby={`${inputId}-title`}>
      <header className="practice-card-header">
        <p className="practice-topic">{exercise.topic}</p>
        <h2 id={`${inputId}-title`} ref={headingRef} tabIndex={-1}>{exercise.title}</h2>
        <p className="practice-prompt">{exercise.prompt}</p>
      </header>

      <div className="practice-task">
        {stage && (
          <div className="practice-ray-prompt" aria-live="polite">
            <p className="practice-ray-instruction">{stage.prompt}</p>
            {exercise.steps.length > 1 && <p className="practice-ray-count">Paprsek {rayStep + 1} z {exercise.steps.length}</p>}
          </div>
        )}
        <Diagram exercise={exercise} stage={stage} attemptedTarget={attemptedTarget} completedSteps={rayStep} reveal={done} onSelectTarget={selectTarget} />
        <div className="practice-controls">
          {exercise.steps ? hintControl : (
            <form className="practice-answer-form" onSubmit={checkAnswer}>
              {exercise.choices ? (
                <ChoiceOptions
                  choices={exercise.choices}
                  value={choice}
                  inputId={inputId}
                  done={done}
                  onChange={(value) => { setChoice(value); setFeedback(null) }}
                />
              ) : (
                <div className="practice-numeric">
                  <label htmlFor={inputId}>Výsledek</label>
                  <div className="practice-numeric-input">
                    <input
                      id={inputId}
                      type="text"
                      inputMode="decimal"
                      value={rawNumber}
                      autoComplete="off"
                      aria-describedby={`${inputId}-unit`}
                      readOnly={done}
                      onChange={(event) => { setRawNumber(event.target.value); setFeedback(null) }}
                    />
                    <span id={`${inputId}-unit`}>{exercise.unit}</span>
                  </div>
                </div>
              )}
              {!done && (
                <div className="practice-actions">
                  <button className="practice-button practice-button--primary" type="submit">Ověřit</button>
                  {hintControl}
                </div>
              )}
            </form>
          )}
          <Feedback feedback={currentFeedback} statusRef={statusRef} />
        </div>
      </div>

      <footer className="practice-card-footer">
        <button className="practice-button practice-button--quiet" type="button" disabled={index === 0} onClick={onBack}>Předchozí</button>
        <span className="practice-page">Úloha {index + 1} z {total}</span>
        <button className={`practice-button ${done ? 'practice-button--primary' : 'practice-button--quiet'}`} type="button" disabled={index === total - 1} onClick={onNext}>Další úloha</button>
      </footer>
    </article>
  )
}

function PracticeMode({ mode }) {
  const { title, exercises } = practiceModes[mode]
  const [progress, setProgress] = useState(() => loadProgress(mode, exercises))
  const [index, setIndex] = useState(() => {
    const firstUnsolved = exercises.findIndex(({ id }) => !progress.includes(id))
    return firstUnsolved === -1 ? exercises.length - 1 : firstUnsolved
  })
  const [resetCount, setResetCount] = useState(0)
  const headingRef = useRef(null)
  const exercise = exercises[index]

  function goTo(newIndex) {
    setIndex(newIndex)
    requestAnimationFrame(() => headingRef.current?.focus())
  }

  function solveExercise() {
    const updatedProgress = [...progress, exercise.id]
    setProgress(updatedProgress)
    saveProgress(mode, updatedProgress)
  }

  function reset() {
    setProgress([])
    saveProgress(mode, [])
    setResetCount(resetCount + 1)
    goTo(0)
  }

  return (
    <section className="practice" aria-label={title}>
      <div className="practice-overview">
        <h1>{title}</h1>
        <div className="practice-summary">
          <div className="practice-progress">
            <span>{progress.length === exercises.length ? 'Všechny úlohy hotové!' : `Vyřešeno ${progress.length} z ${exercises.length}`}</span>
            <progress aria-label="Vyřešené úlohy" max={exercises.length} value={progress.length} />
          </div>
          <button className="practice-button practice-button--quiet practice-reset" type="button" onClick={reset}>Začít znovu</button>
        </div>
      </div>
      <PracticeTask
        key={`${exercise.id}-${resetCount}`}
        exercise={exercise}
        index={index}
        total={exercises.length}
        headingRef={headingRef}
        done={progress.includes(exercise.id)}
        onSolved={solveExercise}
        onBack={() => goTo(index - 1)}
        onNext={() => goTo(index + 1)}
      />
    </section>
  )
}

export default function Practice({ mode }) {
  return <PracticeMode key={mode} mode={mode} />
}
