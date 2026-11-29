import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculationExercises, checkNumber } from '../src/practiceExercises.mjs';

const angle = calculationExercises.find(({ id }) => id === 'refraction-angle');
const critical = calculationExercises.find(({ id }) => id === 'critical-angle');
const distance = calculationExercises.find(({ id }) => id === 'lens-image-distance');

test('answers accept Czech decimals, a decimal point, and optional matching units', () => {
  for (const value of ['19,5', '19.5', ' 19,5 ° ', '19,47']) {
    assert.equal(checkNumber(value, angle), 'correct');
  }
  assert.equal(checkNumber('15 cm', distance), 'correct');
  assert.equal(checkNumber('41,81', critical), 'correct');
});

test('blank, malformed, and numerically wrong answers receive distinct feedback', () => {
  assert.equal(checkNumber('  ', angle), 'empty');
  assert.equal(checkNumber('19,5 cm', angle), 'invalid');
  assert.equal(checkNumber('19.5.1', angle), 'invalid');
  assert.equal(checkNumber('19,7', angle), 'wrong');
  assert.equal(checkNumber('0', angle), 'wrong');
});

test('answers rounded to an adjacent wrong tenth do not pass', () => {
  for (const value of ['19,4', '19,6']) {
    assert.equal(checkNumber(value, angle), 'wrong');
  }
  for (const value of ['41,7', '41,9']) {
    assert.equal(checkNumber(value, critical), 'wrong');
  }
});
