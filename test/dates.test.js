import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, diffDays, isValidDate, msUntilNextMidnight, todayString, weekday } from '../js/dates.js';

test('addDays: 月またぎと年またぎ', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-11-30', 1), '2026-12-01');
  assert.equal(addDays('2027-01-01', -1), '2026-12-31');
});

test('addDays: うるう日', () => {
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(addDays('2027-02-28', 1), '2027-03-01');
});

test('addDays: 負の値と大きな値', () => {
  assert.equal(addDays('2026-12-08', -7), '2026-12-01');
  assert.equal(addDays('2026-12-08', 365), '2027-12-08');
});

test('他国の夏時間の日も1日ずつ進む', () => {
  for (const start of ['2026-03-28', '2026-10-31', '2026-11-01', '2026-04-04']) {
    for (let i = 0; i < 4; i += 1) {
      assert.equal(diffDays(addDays(start, i), addDays(start, i + 1)), 1);
    }
  }
  assert.equal(addDays('2026-03-29', 1), '2026-03-30');
  assert.equal(addDays('2026-11-01', 1), '2026-11-02');
});

test('weekday: 0=日〜6=土', () => {
  assert.equal(weekday('2026-12-08'), 2); // 火
  assert.equal(weekday('2026-12-14'), 1); // 月
  assert.equal(weekday('2026-12-26'), 6); // 土
  assert.equal(weekday('2026-12-27'), 0); // 日
});

test('diffDays は b - a', () => {
  assert.equal(diffDays('2026-12-08', '2026-12-15'), 7);
  assert.equal(diffDays('2026-12-15', '2026-12-08'), -7);
  assert.equal(diffDays('2026-12-08', '2026-12-08'), 0);
});

test('isValidDate', () => {
  assert.equal(isValidDate('2027-02-30'), false);
  assert.equal(isValidDate('2028-02-29'), true);
  assert.equal(isValidDate('2027-02-29'), false);
  assert.equal(isValidDate('2026-13-01'), false);
  assert.equal(isValidDate('2026-1-1'), false);
  assert.equal(isValidDate(20261201), false);
  assert.equal(isValidDate(null), false);
});

test('todayString: 23:59:59 と 00:00:00 で日付が変わる（ローカルの値）', () => {
  assert.equal(todayString(new Date(2026, 11, 8, 23, 59, 59)), '2026-12-08');
  assert.equal(todayString(new Date(2026, 11, 9, 0, 0, 0)), '2026-12-09');
  assert.equal(todayString(new Date(2027, 0, 1, 0, 0, 1)), '2027-01-01');
});

test('msUntilNextMidnight', () => {
  assert.equal(msUntilNextMidnight(new Date(2026, 11, 8, 23, 59, 0)), 60000);
  assert.ok(msUntilNextMidnight(new Date(2026, 11, 8, 0, 0, 0)) > 0);
});
