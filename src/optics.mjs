export const FOCAL_LENGTH = 20
export const OBJECT_HEIGHT = 12

export const MEDIA = {
  air: { label: 'Vzduch', index: 1 },
  water: { label: 'Voda', index: 1.33 },
  glass: { label: 'Sklo', index: 1.5 },
}

const EPSILON = 1e-9
const radians = (degrees) => degrees * Math.PI / 180
const degrees = (radians) => radians * 180 / Math.PI

// A positive image distance is in the outgoing direction, to the right of a
// lens or to the left of a mirror. A negative focal length means divergence.
export function solveImage(objectDistance, focalLength, objectHeight = OBJECT_HEIGHT) {
  if (Math.abs(objectDistance - focalLength) < EPSILON) {
    return { kind: 'infinity', distance: null, magnification: null, height: null }
  }

  const distance = focalLength * objectDistance / (objectDistance - focalLength)
  const magnification = -distance / objectDistance
  return {
    kind: distance > 0 ? 'real' : 'virtual',
    distance,
    magnification,
    height: objectHeight * magnification,
  }
}

// Each outgoing slope is measured along the beam's direction of propagation.
export function principalRays(objectDistance, focalLength, objectHeight = OBJECT_HEIGHT) {
  const rays = [
    { kind: 'parallel', height: objectHeight, slope: -objectHeight / focalLength },
    { kind: 'center', height: 0, slope: -objectHeight / objectDistance },
  ]

  if (Math.abs(objectDistance - focalLength) >= EPSILON) {
    const height = focalLength * objectHeight / (focalLength - objectDistance)
    rays.splice(1, 0, { kind: 'focus', height, slope: 0 })
  }

  return rays
}

export function solvePlaneMirror(objectDistance, objectHeight, eyeDistance, eyeHeight) {
  const distance = objectDistance + eyeDistance
  const hitHeight = eyeHeight + (objectHeight - eyeHeight) * eyeDistance / distance

  return {
    imageDistance: objectDistance,
    imageHeight: objectHeight,
    hitHeight,
    angle: degrees(Math.atan2(Math.abs(objectHeight - eyeHeight), distance)),
  }
}

export function solveRefraction(incidentIndex, outgoingIndex, incidentAngle) {
  const criticalAngle = incidentIndex > outgoingIndex
    ? degrees(Math.asin(outgoingIndex / incidentIndex))
    : null
  const outgoingSine = incidentIndex * Math.sin(radians(incidentAngle)) / outgoingIndex
  const reflectedAngle = incidentAngle

  if (outgoingSine > 1 + EPSILON) {
    return { kind: 'total-reflection', transmittedAngle: null, criticalAngle, reflectedAngle }
  }
  if (criticalAngle !== null && Math.abs(outgoingSine - 1) <= EPSILON) {
    return { kind: 'critical', transmittedAngle: 90, criticalAngle, reflectedAngle }
  }

  return {
    kind: 'transmission',
    transmittedAngle: degrees(Math.asin(Math.min(1, outgoingSine))),
    criticalAngle,
    reflectedAngle,
  }
}

export function solvePeriscope(tilt, eyeDistance, eyeAperture) {
  const outletAngle = 2 * tilt
  const eyeOffset = eyeDistance * Math.tan(radians(outletAngle))
  return { outletAngle, eyeOffset, reachesEye: Math.abs(eyeOffset) <= eyeAperture }
}
