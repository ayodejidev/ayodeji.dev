import assert from 'node:assert/strict';
import test from 'node:test';
import { formatDate } from '../src/lib/format.ts';

test('event dates use an explicit local timezone without changing the instant', () => {
  const date = new Date('2026-10-23T17:10:00-07:00');
  assert.equal(formatDate(date, 'America/Los_Angeles'), 'October 23, 2026');
  assert.equal(date.toISOString(), '2026-10-24T00:10:00.000Z');
  assert.equal(formatDate(date), 'October 24, 2026');
});

test('dates without a timezone keep the existing UTC calendar date', () => {
  assert.equal(formatDate(new Date('2026-09-10')), 'September 10, 2026');
  assert.equal(formatDate(new Date('2026-10-24T00:10:00Z'), undefined), 'October 24, 2026');
});
