import { useId } from 'react'
import { OBJECT_HEIGHT, principalRays } from './optics.mjs'
import './diagram-highlights.css'

const WIDTH = 656
const HEIGHT = 360
const X = 328
const Y = 180
const SCALE = 3.7
const FRAME = { left: 17, right: 639, top: 34, bottom: 322 }
const COLORS = { mint: '#79e4cb', yellow: '#ffc879', blue: '#aabaff', image: '#ffab9a' }
const RAY_COLORS = { parallel: COLORS.mint, focus: COLORS.yellow, center: COLORS.blue }
const point = (x, y) => [X + x * SCALE, Y - y * SCALE]
const angleRadians = (angle) => angle * Math.PI / 180

export const APERTURE_HEIGHT = 31.8

export const PLANE_EYE = { distance: 49, height: -22 }
export const PERISCOPE_EYE = { distance: 144, aperture: 15 }

export function imageFits(result, reflected) {
  const [x, y] = point((reflected ? -1 : 1) * result.distance, result.height)
  return x >= 45 && x <= WIDTH - 45 && y >= 47 && y <= HEIGHT - 48
}

function Plot({ label, children }) {
  const id = useId()

  return (
    <svg className="diagram" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={label}>
      <defs>
        <pattern id={`${id}-small`} width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0H0V16" fill="none" stroke="#1d3546" strokeWidth="1" />
        </pattern>
        <pattern id={`${id}-grid`} x={8} y={4} width="64" height="64" patternUnits="userSpaceOnUse">
          <rect width="64" height="64" fill={`url(#${id}-small)`} />
          <path d="M64 0H0V64" fill="none" stroke="#294558" strokeWidth="1" />
        </pattern>
        <clipPath id={`${id}-clip`}>
          <rect x={FRAME.left} y={FRAME.top} width={FRAME.right - FRAME.left} height={FRAME.bottom - FRAME.top} />
        </clipPath>
      </defs>
      <rect width={WIDTH} height={HEIGHT} fill={`url(#${id}-grid)`} />
      {children(`${id}-clip`)}
    </svg>
  )
}

function Ray({ from, to, color = COLORS.mint, dashed = false, arrow = true, width = 2.3, highlight }) {
  const [x1, y1] = from
  const [x2, y2] = to
  const arrowX = x1 + (x2 - x1) * 0.53
  const arrowY = y1 + (y2 - y1) * 0.53
  const direction = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI

  return (
    <g className={highlight ? 'plot-highlight-ray' : undefined} data-highlight-target={highlight} stroke={color} opacity={dashed ? 0.82 : 1}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={width} strokeDasharray={dashed ? '7 5' : undefined} />
      {arrow && !dashed && Math.hypot(x2 - x1, y2 - y1) > 27 && (
        <path d="M-5-4 3 0-5 4" transform={`translate(${arrowX} ${arrowY}) rotate(${direction})`} fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </g>
  )
}

function Axis({ highlight }) {
  return (
    <g className="plot-axis" data-highlight-target={highlight}>
      <path d={`M17 ${Y}H639`} />
      <text x={632} y={Y + 20} textAnchor="end">optická osa</text>
    </g>
  )
}

function ArrowObject({ x, y, label, image = false, virtual = false, labelSide = 0, highlight }) {
  const color = image ? COLORS.image : '#e9f3f8'
  const direction = y > Y ? -1 : 1

  return (
    <g className={highlight ? 'plot-highlight-image' : undefined} data-highlight-target={highlight} stroke={color} strokeLinejoin="round">
      <line x1={x} x2={x} y1={Y} y2={y} strokeWidth="3.5" strokeDasharray={virtual ? '5 4' : undefined} />
      <path d={`M${x - 6} ${y + 10 * direction}L${x} ${y}l6 ${10 * direction}Z`} fill={virtual ? '#102331' : color} strokeWidth="2" />
      <text className="plot-label" stroke="none" fill={color} x={x + labelSide * 7} y={y - 14 * direction} textAnchor={labelSide === 0 ? 'middle' : labelSide > 0 ? 'start' : 'end'}>{label}</text>
    </g>
  )
}

function Marker({ x, label, highlight }) {
  return (
    <g className="plot-marker" data-highlight-target={highlight}>
      {highlight && <circle className="plot-highlight-ring" cx={x} cy={Y} r="11" />}
      <circle cx={x} cy={Y} r="4" />
      <text x={x} y={Y + 23} textAnchor="middle">{label}</text>
    </g>
  )
}

function HighlightAngle({ origin, arcSegment, highlight }) {
  return (
    <g className="plot-highlight-angle" data-highlight-target={highlight}>
      <path d={`M${origin.join(' ')}L${arcSegment}Z`} />
      <path d={`M${arcSegment}`} />
    </g>
  )
}

function Optic({ type }) {
  if (type === 'plane') {
    return (
      <g className="plot-optic" transform={`translate(${X})`}>
        <path d="M0 62V298" />
        {Array.from({ length: 17 }, (_, index) => (
          <path key={index} className="mirror-back" d={`M0 ${65 + index * 14}l11 -8`} />
        ))}
      </g>
    )
  }

  if (type === 'concave' || type === 'convex') {
    const curvature = type === 'concave' ? 1 : -1
    return (
      <g className="plot-optic" transform={`translate(${X})`}>
        <path d={`M${-18 * curvature} 62Q${18 * curvature} 180 ${-18 * curvature} 298`} />
        <path className="mirror-back" d={`M${-18 * curvature + 6} 62Q${18 * curvature + 6} 180 ${-18 * curvature + 6} 298`} />
      </g>
    )
  }

  const shape = type === 'converging'
    ? 'M0 62C-18 103-18 256 0 298C18 256 18 103 0 62Z'
    : 'M-13 62H13C2 121 2 239 13 298H-13C-2 239-2 121-13 62Z'

  return (
    <g className="plot-optic" transform={`translate(${X})`}>
      <path className="lens-shape" d={shape} />
      <path className="optic-principal-plane" d="M0 63V297" />
    </g>
  )
}

function visibleRayEnd([x, y], directionX, slope) {
  const directionY = -slope
  const runX = directionX > 0 ? FRAME.right - x : x - FRAME.left
  const runY = directionY > 0 ? (FRAME.bottom - y) / directionY : (FRAME.top - y) / directionY
  const run = directionY === 0 ? runX : Math.min(runX, runY)
  return [x + run * directionX, y + run * directionY]
}

export function FocalDiagram({ type, distance, focalLength, result, label, highlight }) {
  const reflected = type === 'concave' || type === 'convex'
  const direction = reflected ? -1 : 1
  const objectTip = point(-distance, OBJECT_HEIGHT)
  const imageTip = point(direction * result.distance, result.height)
  const visibleImage = result.kind !== 'infinity' && imageFits(result, reflected)
  const rays = principalRays(distance, focalLength).filter((ray) => Math.abs(ray.height) <= APERTURE_HEIGHT)
  const focus = Math.abs(focalLength)
  const focusHighlight = highlight === 'focus' ? highlight : undefined
  const imageHighlight = highlight === `${result.kind}-image` ? highlight : undefined
  const objectLabelSide = visibleImage && result.height > 0 && Math.abs(imageTip[0] - objectTip[0]) < 83
    ? Math.sign(objectTip[0] - imageTip[0]) : 0

  return (
    <Plot label={label}>
      {(clip) => (
        <>
          <Axis highlight={highlight === 'axis' ? highlight : undefined} />
          <Optic type={type} />
          <g clipPath={`url(#${clip})`}>
            {rays.map(({ kind, height, slope }) => {
              const hit = point(0, height)
              const end = visibleRayEnd(hit, direction, slope)
              const color = RAY_COLORS[kind]
              const backwardTarget = kind === 'parallel' && focalLength < 0 ? point(direction * focalLength, 0) : imageTip

              return (
                <g key={kind}>
                  <Ray from={objectTip} to={hit} color={color} />
                  <Ray from={hit} to={end} color={color} />
                  {result.kind === 'virtual' && <Ray from={hit} to={backwardTarget} color={color} dashed />}
                  {kind === 'focus' && focalLength < 0 && <Ray from={hit} to={point(-focalLength, 0)} color={color} dashed />}
                  {kind === 'focus' && focalLength > distance && <Ray from={objectTip} to={point(-focalLength, 0)} color={color} dashed />}
                </g>
              )
            })}
          </g>
          {reflected ? (
            <>
              <Marker x={point(-focalLength, 0)[0]} label="F" highlight={focusHighlight} />
              <Marker x={point(-2 * focalLength, 0)[0]} label="S" highlight={highlight === 'center-curvature' ? highlight : undefined} />
              <Marker x={X} label="V" highlight={highlight === 'vertex' ? highlight : undefined} />
            </>
          ) : (
            <>
              <Marker x={point(-focus, 0)[0]} label="F" highlight={focusHighlight} />
              <Marker x={point(focus, 0)[0]} label="F" highlight={focusHighlight} />
              <Marker x={point(-2 * focus, 0)[0]} label="2F" />
              <Marker x={point(2 * focus, 0)[0]} label="2F" />
            </>
          )}
          <ArrowObject x={objectTip[0]} y={objectTip[1]} label="Předmět" labelSide={objectLabelSide} />
          {visibleImage && (
            <ArrowObject x={imageTip[0]} y={imageTip[1]} label="Obraz" image virtual={result.kind === 'virtual'}
              labelSide={-objectLabelSide} highlight={imageHighlight} />
          )}
          {result.kind === 'infinity' && <text x="632" y="311" textAnchor="end" className="plot-message">Paprsky jsou rovnoběžné</text>}
          {result.kind !== 'infinity' && !visibleImage && <text x="632" y="311" textAnchor="end" className="plot-message">Obraz je mimo nákres</text>}
        </>
      )}
    </Plot>
  )
}

function Eye({ x, y, seen = true }) {
  return (
    <g transform={`translate(${x} ${y})`} className={`plot-eye${seen ? '' : ' plot-eye-miss'}`}>
      <path d="M-13 0Q0-14 13 0Q0 14-13 0Z" />
      <circle cx="0" cy="0" r="3.6" />
    </g>
  )
}

export function PlaneDiagram({ distance, result, label, highlight }) {
  const objectHeight = OBJECT_HEIGHT
  const objectTip = point(-distance, objectHeight)
  const imageTip = point(result.imageDistance, result.imageHeight)
  const eye = point(-PLANE_EYE.distance, PLANE_EYE.height)
  const hit = point(0, result.hitHeight)
  const secondHeight = 25
  const secondHit = point(0, secondHeight)
  const secondSlope = (secondHeight - objectHeight) / distance
  const secondEnd = visibleRayEnd(secondHit, -1, secondSlope)
  const arcRadius = 32
  const angle = angleRadians(result.angle)
  const angleX = X - arcRadius * Math.cos(angle)
  const angleY = arcRadius * Math.sin(angle)
  const reflectedArc = `${X - arcRadius} ${hit[1]}A${arcRadius} ${arcRadius} 0 0 0 ${angleX} ${hit[1] + angleY}`

  return (
    <Plot label={label}>
      {(clip) => (
        <>
          <Axis />
          <Optic type="plane" />
          <path className="plot-normal" d={`M${X - 58} ${hit[1]}h112`} data-highlight-target={highlight === 'normal' ? highlight : undefined} />
          {highlight === 'reflection-angle' && <HighlightAngle origin={hit} arcSegment={reflectedArc} highlight={highlight} />}
          <g clipPath={`url(#${clip})`}>
            <Ray from={objectTip} to={hit} />
            <Ray from={hit} to={eye} />
            <Ray from={hit} to={imageTip} dashed />
            <Ray from={objectTip} to={secondHit} color={COLORS.yellow} />
            <Ray from={secondHit} to={secondEnd} color={COLORS.yellow} />
            <Ray from={secondHit} to={imageTip} color={COLORS.yellow} dashed />
          </g>
          <path d={`M${angleX} ${hit[1] - angleY}A${arcRadius} ${arcRadius} 0 0 0 ${angleX} ${hit[1] + angleY}`} fill="none" stroke={COLORS.mint} strokeWidth="1.3" />
          <Eye x={eye[0]} y={eye[1]} />
          <text className="plot-label" x={eye[0]} y={eye[1] + 30} textAnchor="middle">Oko</text>
          <ArrowObject x={objectTip[0]} y={objectTip[1]} label="Předmět" />
          <ArrowObject x={imageTip[0]} y={imageTip[1]} label="Obraz" image virtual highlight={highlight === 'virtual-image' ? highlight : undefined} />
        </>
      )}
    </Plot>
  )
}

export function RefractionDiagram({ angle, input, output, result, label, highlight }) {
  const origin = [X, Y]
  const incidence = angleRadians(angle)
  const incoming = [X - 144 * Math.sin(incidence), Y - 144 * Math.cos(incidence)]
  const reflected = result.kind === 'total-reflection'
  const outgoingAngle = angleRadians(reflected ? result.reflectedAngle : result.transmittedAngle)
  const outgoing = [X + 146 * Math.sin(outgoingAngle), Y + 146 * Math.cos(outgoingAngle) * (reflected ? -1 : 1)]
  const radius = 52
  const outgoingRadius = reflected ? radius : 41
  const incidentArc = [X - radius * Math.sin(incidence), Y - radius * Math.cos(incidence)]
  const outgoingArc = [X + outgoingRadius * Math.sin(outgoingAngle), Y + outgoingRadius * Math.cos(outgoingAngle) * (reflected ? -1 : 1)]
  const incidentArcSegment = `${X} ${Y - radius}A${radius} ${radius} 0 0 0 ${incidentArc.join(' ')}`
  const outgoingArcSegment = `${X} ${Y + (reflected ? -outgoingRadius : outgoingRadius)}A${outgoingRadius} ${outgoingRadius} 0 0 ${reflected ? 1 : 0} ${outgoingArc.join(' ')}`
  const criticalHighlight = highlight === 'critical-angle' && result.kind === 'critical'
  const refractionHighlight = highlight === 'refraction-angle' && !reflected && outgoingAngle > 0
  const rayHighlight = highlight === 'total-reflection' && reflected
  const outgoingLabelX = X + (outgoingRadius + 15) * Math.sin(outgoingAngle / 2) + 3

  return (
    <Plot label={label}>
      {() => (
        <>
          <rect x="0" y={Y} width={WIDTH} height={HEIGHT - Y} fill="#38666e" opacity=".23" />
          <path className="plot-boundary" d={`M17 ${Y}H639`} data-highlight-target={highlight === 'boundary' ? highlight : undefined} />
          <path className="plot-normal" d={`M${X} 30V328`} data-highlight-target={highlight === 'normal' ? highlight : undefined} />
          <text className="plot-label" x={X + 13} y="47">Kolmice</text>
          <text className="plot-label" x="28" y={Y - 15}>{input.label}</text>
          <text className="plot-label" x="28" y={Y + 30}>{output.label}</text>
          <text className="plot-label" x="628" y={Y - 15} textAnchor="end">Rozhraní</text>
          {(criticalHighlight || refractionHighlight) && (
            <HighlightAngle origin={origin} arcSegment={criticalHighlight ? incidentArcSegment : outgoingArcSegment} highlight={highlight} />
          )}
          <Ray from={incoming} to={origin} />
          <Ray from={origin} to={outgoing} color={COLORS.yellow} highlight={rayHighlight ? highlight : undefined} />
          <path d={`M${incidentArcSegment}`} fill="none" stroke={COLORS.mint} strokeWidth="1.5" />
          <path d={`M${outgoingArcSegment}`} fill="none" stroke={COLORS.yellow} strokeWidth="1.5" />
          {(angle >= 12 || criticalHighlight) && (
            <text className={criticalHighlight ? 'plot-angle plot-highlight-angle-label' : 'plot-angle'}
              x={X - 67 * Math.sin(incidence / 2)} y={Y - 67 * Math.cos(incidence / 2)} fill={COLORS.mint} textAnchor="end">α</text>
          )}
          {(refractionHighlight || outgoingAngle >= angleRadians(12)) && (
            <text className={refractionHighlight ? 'plot-angle plot-highlight-angle-label' : 'plot-angle'}
              x={refractionHighlight ? Math.max(X + 16, outgoingLabelX) : outgoingLabelX}
              y={Y + (outgoingRadius + 15) * Math.cos(outgoingAngle / 2) * (reflected ? -1 : 1)} fill={COLORS.yellow}>
              {reflected ? 'α′' : 'β'}
            </text>
          )}
          <circle cx={X} cy={Y} r="4" fill="#eff9fb" />
        </>
      )}
    </Plot>
  )
}

export function PeriscopeDiagram({ tilt, result, label, highlight }) {
  const mirrorX = 327
  const topY = 102
  const bottomY = 262
  const eyeX = mirrorX + PERISCOPE_EYE.distance
  const outlet = [eyeX, bottomY + result.eyeOffset]
  const slope = result.eyeOffset / PERISCOPE_EYE.distance
  const wallY = slope < 0 ? 231 : 292
  const wallX = mirrorX + (wallY - bottomY) / slope
  const exitX = 439
  const end = result.reachesEye ? outlet : wallX < exitX ? [wallX, wallY] : visibleRayEnd([mirrorX, bottomY], 1, -slope)

  return (
    <Plot label={label}>
      {(clip) => (
        <>
          <path className="periscope-body" d={`M205 71H359V231H${exitX}V292H295V133H205Z`} />
          <text className="plot-label" x="204" y="53">Vstup světla</text>
          <g className="plot-optic" transform={`translate(${mirrorX} ${topY}) rotate(45)`}>
            <path d="M-29 0H29" data-highlight-target={highlight === 'upper-mirror' ? highlight : undefined} />
            <path d="M-29 5H29" className="mirror-back" />
          </g>
          <g className="plot-optic" transform={`translate(${mirrorX} ${bottomY}) rotate(${45 + tilt})`}>
            <path d="M-29 0H29" data-highlight-target={highlight === 'lower-mirror' ? highlight : undefined} />
            <path d="M-29 5H29" className="mirror-back" />
          </g>
          <g clipPath={`url(#${clip})`}>
            <Ray from={[88, topY]} to={[mirrorX, topY]} />
            <Ray from={[mirrorX, topY]} to={[mirrorX, bottomY]} />
            <Ray from={[mirrorX, bottomY]} to={end} color={COLORS.yellow} highlight={highlight === 'outgoing-ray' ? highlight : undefined} />
          </g>
          <g className="plot-target" transform={`translate(88 ${topY})`}>
            <path d="M-23 19H28L17 32H-13Z M-6 19V-18L17 10H-6" />
            <path d="M-29 39q5 4 10 0t10 0 10 0 10 0 10 0 10 0" />
          </g>
          <text className="plot-label" x="88" y={topY + 65} textAnchor="middle">Loď</text>
          <path className="plot-normal" d={`M${eyeX} ${bottomY - 17}v34`} />
          <Eye x={eyeX} y={bottomY} seen={result.reachesEye} />
          <text className="plot-label" x={eyeX} y={bottomY + 39} textAnchor="middle">Oko</text>
          <text className="plot-label" x={mirrorX + 51} y={topY + 5}>45°</text>
          <text className="plot-label" x={mirrorX - 43} y={bottomY + 19} textAnchor="end">{45 + tilt}°</text>
        </>
      )}
    </Plot>
  )
}
