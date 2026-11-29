import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  principalRays, solveImage, solvePeriscope, solvePlaneMirror, solveRefraction,
} from '../src/optics.mjs';

function near(actual, expected, tolerance = 1e-8) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `Expected ${actual} to be near ${expected}`);
}

test('a converging element forms the expected image on either side of its focal threshold', () => {
  for (const [object, kind, distance, magnification] of [
    [60, 'real', 30, -0.5],
    [40, 'real', 40, -1],
    [30, 'real', 60, -2],
    [21, 'real', 420, -20],
    [19, 'virtual', -380, 20],
    [10, 'virtual', -20, 2],
  ]) {
    const image = solveImage(object, 20, 12);
    assert.equal(image.kind, kind);
    near(image.distance, distance);
    near(image.magnification, magnification);
    near(image.height, 12 * magnification);
  }
});

test('a diverging element forms a virtual, smaller, upright image', () => {
  const image = solveImage(40, -20, 12);
  assert.equal(image.kind, 'virtual');
  near(image.distance, -40 / 3);
  near(image.height, 4);
});

test('crossing the front focus of a diverging lens preserves the image type', () => {
  const images = [21, 20, 19].map(distance => solveImage(distance, -20, 12));
  for (const image of images) {
    assert.equal(image.kind, 'virtual');
    assert.ok(image.magnification > 0 && image.magnification < 1);
  }
  near(images[1].distance, -10);
  assert.ok(images[0].distance < images[1].distance && images[1].distance < images[2].distance);
});

test('all three principal rays or their extensions meet at the image', () => {
  for (const [object, focal] of [[60, 20], [10, 20], [40, -20]]) {
    const image = solveImage(object, focal);
    const rays = principalRays(object, focal);
    assert.equal(rays.length, 3);
    for (const ray of rays) {
      near(ray.height + ray.slope * image.distance, image.height);
    }
  }
});

test('an object at the focus produces parallel outgoing rays and no finite image', () => {
  const image = solveImage(20, 20);
  assert.equal(image.kind, 'infinity');
  assert.equal(image.distance, null);
  const rays = principalRays(20, 20);
  assert.equal(rays.length, 2);
  near(rays[0].slope, rays[1].slope);
});

test('plane mirror maps the object symmetrically and obeys equal reflection angles', () => {
  const result = solvePlaneMirror(30, 12, 50, 36);
  assert.equal(result.imageDistance, 30);
  assert.equal(result.imageHeight, 12);
  near(result.hitHeight, 21);
  near((result.hitHeight - 12) / 30, (36 - result.hitHeight) / 50);
});

test('refraction handles normal incidence, bending in either direction and the critical angle', () => {
  near(solveRefraction(1, 1.5, 0).transmittedAngle, 0);
  near(solveRefraction(1, 1.5, 30).transmittedAngle, 19.471220634);
  near(solveRefraction(1.5, 1, 30).transmittedAngle, 48.5903778907);
  const criticalAngle = solveRefraction(1.5, 1, 0).criticalAngle;
  near(criticalAngle, 41.8103148958);
  const critical = solveRefraction(1.5, 1, criticalAngle);
  assert.equal(critical.kind, 'critical');
  near(critical.transmittedAngle, 90);
  const total = solveRefraction(1.5, 1, criticalAngle + 0.1);
  assert.equal(total.kind, 'total-reflection');
  assert.equal(total.transmittedAngle, null);
  near(total.reflectedAngle, criticalAngle + 0.1);
});

test('parallel periscope mirrors send light to the eye and a tilt can miss it', () => {
  assert.deepEqual(solvePeriscope(0, 100, 10), {
    outletAngle: 0, eyeOffset: 0, reachesEye: true,
  });
  near(solvePeriscope(10, 100, 10).outletAngle, 20);
  assert.equal(solvePeriscope(10, 100, 10).reachesEye, false);
  assert.equal(solvePeriscope(-10, 100, 10).reachesEye, false);
});
