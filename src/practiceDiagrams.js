import { MEDIA, solveImage, solveRefraction } from './optics.mjs'

export const diagramWidth = 480
export const diagramHeight = 270

const axisY = 152
const ink = {
  background: '#172337',
  grid: '#24354d',
  faint: '#8ca0bb',
  pale: '#e2eaf6',
  mint: '#73e4c3',
  yellow: '#ffdc86',
  lilac: '#d1c4ff',
  glass: '#233d52',
}

function stroke(context, from, to, color, { width = 1.5, dash = [], arrow = false } = {}) {
  context.strokeStyle = color
  context.lineWidth = width
  context.setLineDash(dash)
  context.beginPath()
  context.moveTo(...from)
  context.lineTo(...to)
  context.stroke()
  context.setLineDash([])

  if (arrow) {
    const dx = to[0] - from[0]
    const dy = to[1] - from[1]
    const angle = Math.atan2(dy, dx)
    const x = from[0] + dx * 0.64
    const y = from[1] + dy * 0.64
    context.fillStyle = color
    context.beginPath()
    context.moveTo(x, y)
    context.lineTo(x - 10 * Math.cos(angle - 0.47), y - 10 * Math.sin(angle - 0.47))
    context.lineTo(x - 10 * Math.cos(angle + 0.47), y - 10 * Math.sin(angle + 0.47))
    context.closePath()
    context.fill()
  }
}

function ray(context, from, to, color = ink.yellow) {
  stroke(context, from, to, color, { width: 2.5, arrow: true })
}

function projected(context, from, to, color = ink.mint) {
  stroke(context, from, to, color, { width: 2, dash: [6, 5] })
}

function label(context, value, x, y, options = {}) {
  const { color = ink.pale, align = 'center', size = 17 } = options
  context.fillStyle = color
  context.font = `600 ${size}px system-ui, sans-serif`
  context.textAlign = align
  context.textBaseline = 'middle'
  context.fillText(value, x, y)
}

function dot(context, x, y, color = ink.pale) {
  context.fillStyle = color
  context.beginPath()
  context.arc(x, y, 3.5, 0, 2 * Math.PI)
  context.fill()
}

function opticalAxis(context, marks = [], markOffset = 27) {
  stroke(context, [23, axisY], [457, axisY], ink.faint, { dash: [5, 5] })
  for (const [x, name] of marks) {
    dot(context, x, axisY)
    label(context, name, x, axisY + markOffset)
  }
}

function candle(context, [x, tip], color = ink.yellow) {
  const direction = Math.sign(axisY - tip)
  const stemTop = tip + 14 * direction
  context.fillStyle = color
  context.fillRect(x - 6, Math.min(axisY, stemTop), 12, Math.abs(axisY - stemTop))
  context.beginPath()
  context.moveTo(x, tip)
  context.quadraticCurveTo(x + 14, tip + 12 * direction, x, tip + 12 * direction)
  context.quadraticCurveTo(x - 12, tip + 12 * direction, x, tip)
  context.fill()
}

function lens(context, x, converging) {
  const top = 45
  const bottom = 245
  context.beginPath()
  if (converging) {
    context.moveTo(x, top)
    context.quadraticCurveTo(x + 48, axisY, x, bottom)
    context.quadraticCurveTo(x - 48, axisY, x, top)
  } else {
    context.moveTo(x - 22, top)
    context.quadraticCurveTo(x + 13, axisY, x - 22, bottom)
    context.lineTo(x + 22, bottom)
    context.quadraticCurveTo(x - 13, axisY, x + 22, top)
    context.closePath()
  }
  context.fillStyle = '#274b59'
  context.strokeStyle = ink.mint
  context.lineWidth = 2
  context.fill()
  context.stroke()
  stroke(context, [x, top + 10], [x, bottom - 10], '#47737d', { dash: [4, 5] })
}

function mirror(context, x, type = 'plane') {
  const top = 43
  const bottom = 238
  const curvature = { concave: -5, convex: 5, plane: 0 }[type]

  for (let y = top + 5; y < bottom; y += 14) {
    const surfaceX = x + (curvature * (y - axisY) ** 2) / 10000
    stroke(context, [surfaceX, y], [surfaceX + 12, y + 8], '#58718c')
  }

  context.strokeStyle = '#c1d4ee'
  context.lineWidth = 4
  context.beginPath()
  context.moveTo(x + curvature, top)
  context.quadraticCurveTo(x - curvature, axisY, x + curvature, bottom)
  context.stroke()
}

function lineEnd(from, through, endX) {
  const slope = (through[1] - from[1]) / (through[0] - from[0])
  const endY = from[1] + (endX - from[0]) * slope
  const clippedY = Math.min(246, Math.max(24, endY))
  return clippedY === endY ? [endX, endY] : [from[0] + (clippedY - from[1]) / slope, clippedY]
}

function diagramOfImage(context, type, reveal) {
  const configurations = {
    'converging-image': { instrument: 'lens', x: 235, focal: 51, distance: 153, height: 66 },
    'concave-between': { instrument: 'concave', x: 365, focal: 71, distance: 104, height: 37 },
    'concave-near': { instrument: 'concave', x: 318, focal: 61, distance: 33, height: 43 },
    'convex-image': { instrument: 'convex', x: 253, focal: -91, distance: 163, height: 64 },
  }
  const { instrument, x, focal, distance, height } = configurations[type]
  const isLens = instrument === 'lens'
  const marks = isLens
    ? [[x - 2 * focal, '2F'], [x - focal, 'F'], [x + focal, 'F'], [x + 2 * focal, '2F']]
    : [[x - 2 * focal, 'S'], [x - focal, 'F'], [x, 'V']]
  const tip = [x - distance, axisY - height]
  const { distance: imageDistance, height: imageHeight } = solveImage(distance, focal, height)
  const image = [x + (isLens ? imageDistance : -imageDistance), axisY - imageHeight]
  const parallelHit = [x, tip[1]]
  const axisHit = [x, axisY]

  opticalAxis(context, marks)
  if (isLens) lens(context, x, true)
  else mirror(context, x, instrument)

  if (isLens) {
    const screenX = reveal ? image[0] : 382
    stroke(context, [screenX, 56], [screenX, 236], '#91a5bf', { width: 4 })
    label(context, 'stínítko', screenX, 40, { size: 16 })
  }

  if (reveal) {
    const endX = isLens ? image[0] : 34
    ray(context, tip, parallelHit)
    ray(context, tip, axisHit, ink.lilac)
    ray(context, parallelHit, lineEnd(parallelHit, image, endX))
    ray(context, axisHit, lineEnd(axisHit, image, endX), ink.lilac)

    if (imageDistance < 0) {
      projected(context, parallelHit, image)
      projected(context, axisHit, image, ink.lilac)
    }
    candle(context, image, ink.mint)
  }

  if (reveal && (type === 'concave-between' || type === 'concave-near')) {
    label(context, 'obraz', image[0], imageDistance > 0 ? axisY - 16 : image[1] - 14, { color: ink.mint, size: 15 })
  }
  candle(context, tip)
}

function drawPlane(context, reveal) {
  const x = 243
  const tip = [112, 79]
  const image = [2 * x - tip[0], tip[1]]

  opticalAxis(context)
  mirror(context, x)
  candle(context, tip)
  label(context, 'svíčka', tip[0], 189)

  for (const [height, backX] of [[108, 75], [137, 86]]) {
    const hit = [x, height]
    ray(context, tip, hit)
    ray(context, hit, lineEnd(hit, image, backX))
    if (reveal) projected(context, hit, image)
  }
  if (reveal) {
    candle(context, image, ink.mint)
    label(context, 'zdánlivý obraz', image[0], 189, { color: ink.mint })
  }
}

function drawLensRay(context, diverging, reveal) {
  const x = 235
  const focal = 100
  const marks = [[x - focal, 'F'], [x + focal, 'F']]
  if (!diverging) marks.push([x + 2 * focal, '2F'])
  opticalAxis(context, marks, diverging ? 23 : 31)
  lens(context, x, !diverging)

  const source = [54, 86]
  if (!diverging) candle(context, source)
  for (const y of diverging ? [107, 197] : [source[1]]) {
    const hit = [x, y]
    ray(context, [source[0], y], hit)
    if (reveal) {
      const focus = [x + (diverging ? -focal : focal), axisY]
      ray(context, hit, lineEnd(hit, focus, 444), ink.mint)
      if (diverging) projected(context, hit, focus)
    }
  }
}

function drawConcaveRays(context, completed) {
  const x = 384
  const focus = [284, axisY]
  const vertex = [x, axisY]
  const tip = [83, 83]
  const firstHit = [x, tip[1]]
  const { distance, height } = solveImage(x - tip[0], x - focus[0], axisY - tip[1])
  const image = [x - distance, axisY - height]
  const secondHit = [x, image[1]]

  opticalAxis(context, [[184, 'S'], [focus[0], 'F'], [x, 'V']], 31)
  mirror(context, x, 'concave')
  candle(context, tip)
  ray(context, tip, firstHit)

  if (completed >= 1) {
    ray(context, firstHit, lineEnd(firstHit, focus, 80))
    ray(context, tip, secondHit, ink.mint)
  }
  if (completed >= 2) {
    ray(context, secondHit, [62, secondHit[1]], ink.mint)
    ray(context, tip, vertex, ink.lilac)
  }
  if (completed >= 3) {
    ray(context, vertex, lineEnd(vertex, image, 64), ink.lilac)
    candle(context, image, ink.mint)
    label(context, 'obraz', image[0], image[1] + 21, { color: ink.mint })
  }
}

function drawConvexRay(context, reveal) {
  const x = 253
  const hit = [x, 101]
  const focus = [344, axisY]
  opticalAxis(context, [[x, 'V'], [focus[0], 'F'], [435, 'S']], 31)
  mirror(context, x, 'convex')
  ray(context, [49, hit[1]], hit)
  if (reveal) {
    ray(context, hit, lineEnd(hit, focus, 113), ink.mint)
    projected(context, hit, focus)
  }
}

function drawPeriscope(context, reveal) {
  const upper = [248, 70]
  const lower = [248, 203]
  stroke(context, [214, 39], [279, 39], '#7891ad', { width: 5 })
  stroke(context, [279, 39], [279, 167], '#7891ad', { width: 5 })
  stroke(context, [214, 90], [214, 236], '#7891ad', { width: 5 })
  stroke(context, [214, 236], [279, 236], '#7891ad', { width: 5 })
  for (const [x, y] of [upper, lower]) {
    stroke(context, [x - 23, y - 23], [x + 23, y + 23], ink.pale, { width: 4 })
  }
  label(context, '45°', 309, 65, { color: ink.faint, align: 'left' })
  label(context, '45°', 183, 204, { color: ink.faint, align: 'right' })
  ray(context, [61, upper[1]], upper)
  if (reveal) {
    ray(context, upper, lower, ink.mint)
    ray(context, lower, [425, lower[1]], ink.mint)
    label(context, 'k oku', 401, 226, { color: ink.mint, size: 16 })
  }
}

const radians = (degrees) => degrees * Math.PI / 180

function fromNormal([x, y], angle, length, side, direction) {
  return [x + side * length * Math.sin(radians(angle)), y + direction * length * Math.cos(radians(angle))]
}

function drawMedia(context, exercise, reveal) {
  const hit = [239, 137]
  const intoGlass = exercise.visual === 'refraction-in'
  const total = exercise.visual === 'total-reflection'
  const critical = exercise.visual === 'critical-angle'
  const numerical = exercise.id === 'refraction-angle'
  const air = MEDIA.air.index
  const glass = MEDIA.glass.index
  const criticalAngle = solveRefraction(glass, air, 0).criticalAngle
  const incidence = intoGlass ? (numerical ? 30 : 52) : (total ? 50 : critical ? criticalAngle : 29)
  const { transmittedAngle, reflectedAngle } = intoGlass
    ? solveRefraction(air, glass, incidence)
    : solveRefraction(glass, air, incidence)

  context.fillStyle = ink.glass
  context.fillRect(0, hit[1], diagramWidth, diagramHeight - hit[1])
  stroke(context, [26, hit[1]], [454, hit[1]], '#86bdcf', { width: 2 })
  stroke(context, [hit[0], 25], [hit[0], 246], ink.faint, { dash: [5, 5] })
  label(context, 'vzduch', 38, 34, { align: 'left' })
  label(context, 'sklo', 38, 225, { align: 'left' })
  label(context, 'kolmice', hit[0] + 11, 33, { align: 'left', color: ink.faint, size: 16 })

  ray(context, fromNormal(hit, incidence, 121, -1, intoGlass ? -1 : 1), hit)
  if (reveal) {
    if (total) ray(context, hit, fromNormal(hit, reflectedAngle, 121, 1, 1), ink.mint)
    else if (critical) ray(context, hit, [429, hit[1]], ink.mint)
    else {
      ray(context, hit, fromNormal(hit, transmittedAngle, 116, 1, intoGlass ? 1 : -1), ink.mint)
      stroke(context, hit, fromNormal(hit, reflectedAngle, 92, 1, intoGlass ? -1 : 1), '#b7a77f', { width: 1.5 })
    }
  }
}

function drawReflection(context, fromSurface, reveal) {
  const hit = [233, 192]
  const incidence = fromSurface ? 62 : 37
  const angleStart = -90 - incidence
  const angleEnd = fromSurface ? -180 : -90
  stroke(context, [40, hit[1]], [439, hit[1]], ink.pale, { width: 4 })
  for (let x = 52; x < 434; x += 19) {
    stroke(context, [x, hit[1] + 3], [x - 9, hit[1] + 14], '#58718c')
  }
  stroke(context, [hit[0], 28], hit, ink.faint, { dash: [5, 5] })
  label(context, 'kolmice', hit[0] + 12, 35, { align: 'left', color: ink.faint, size: 16 })
  label(context, 'rovinné zrcadlo', 238, 228, { size: 16 })
  ray(context, fromNormal(hit, incidence, 159, -1, -1), hit)
  context.beginPath()
  context.arc(...hit, 43, radians(Math.min(angleStart, angleEnd)), radians(Math.max(angleStart, angleEnd)))
  context.strokeStyle = ink.yellow
  context.lineWidth = 2
  context.stroke()
  label(context, fromSurface ? '28°' : '37°', fromSurface ? 164 : 208, fromSurface ? 174 : 136, { color: ink.yellow })

  if (reveal) {
    ray(context, hit, fromNormal(hit, incidence, 159, 1, -1), ink.mint)
    label(context, `${incidence}°`, fromSurface ? 278 : 260, fromSurface ? 140 : 135, { color: ink.mint })
  }
}

function drawMirrorFocus(context, reveal) {
  const x = 379
  const center = 103
  opticalAxis(context, [[center, 'S'], [x, 'V']])
  mirror(context, x, 'concave')
  stroke(context, [center, 209], [x, 209], ink.faint)
  for (const endpoint of [center, x]) {
    stroke(context, [endpoint, 201], [endpoint, 217], ink.faint)
  }
  label(context, '36 cm', (center + x) / 2, 228)
  if (reveal) {
    dot(context, (center + x) / 2, axisY, ink.mint)
    label(context, 'F', (center + x) / 2, axisY + 27, { color: ink.mint })
  }
}

export function drawPracticeDiagram(context, exercise, completedSteps, reveal) {
  context.setTransform(2, 0, 0, 2, 0, 0)
  context.lineCap = 'round'
  context.fillStyle = ink.background
  context.fillRect(0, 0, diagramWidth, diagramHeight)

  for (let x = 0; x < diagramWidth; x += 24) {
    stroke(context, [x, 0], [x, diagramHeight], ink.grid, { width: 0.65 })
  }
  for (let y = 0; y < diagramHeight; y += 24) {
    stroke(context, [0, y], [diagramWidth, y], ink.grid, { width: 0.65 })
  }

  switch (exercise.visual) {
    case 'converging-image':
    case 'concave-between':
    case 'concave-near':
    case 'convex-image':
      diagramOfImage(context, exercise.visual, reveal)
      break
    case 'converging-rays':
    case 'diverging':
      drawLensRay(context, exercise.visual === 'diverging', reveal)
      break
    case 'plane':
      drawPlane(context, reveal)
      break
    case 'concave-rays':
      drawConcaveRays(context, completedSteps)
      break
    case 'convex-rays':
      drawConvexRay(context, reveal)
      break
    case 'periscope':
      drawPeriscope(context, reveal)
      break
    case 'refraction-in':
    case 'refraction-out':
    case 'total-reflection':
    case 'critical-angle':
      drawMedia(context, exercise, reveal)
      break
    case 'reflection':
    case 'reflection-surface':
      drawReflection(context, exercise.visual === 'reflection-surface', reveal)
      break
    case 'mirror-focus':
      drawMirrorFocus(context, reveal)
      break
  }
}
