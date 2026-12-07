import assert from 'node:assert/strict';
import { test } from 'node:test';

import { currentMonth, formatDate, niceMax, queryString, today } from '../src/lib/format.js';

test('formatDate keeps the calendar day', () => {
  assert.equal(formatDate('2026-03-05'), '05/03/2026');
});

test('today and currentMonth use local time', () => {
  const lateEvening = new Date(2026, 0, 31, 23, 59);
  assert.equal(today(lateEvening), '2026-01-31');
  assert.equal(currentMonth(lateEvening), '2026-01');
});

test('niceMax rounds up to a readable axis bound', () => {
  assert.equal(niceMax(0), 100);
  assert.equal(niceMax(1800), 2000);
  assert.equal(niceMax(2100), 4000);
});

test('queryString drops empty filters', () => {
  assert.equal(queryString({ kind: '', category_id: null, limit: 25 }), '?limit=25');
  assert.equal(queryString({ kind: '' }), '');
});
