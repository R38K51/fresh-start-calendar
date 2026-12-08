import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SOLAR_TERM_CHECKED_ON, SOLAR_TERM_DATES } from '../js/solar-term-dates.js';
import { TERM_ORDER, seasonOf } from '../js/solar-term-text.js';
import { diffDays, isValidDate } from '../js/dates.js';

test('25行で、日付が実在し昇順', () => {
  assert.equal(SOLAR_TERM_DATES.length, 25);
  for (const row of SOLAR_TERM_DATES) assert.ok(isValidDate(row.date), row.date);
  const dates = SOLAR_TERM_DATES.map((r) => r.date);
  assert.deepEqual(dates, [...dates].sort());
  assert.equal(new Set(dates).size, 25);
});

test('最初が 2026-12-22 冬至、最後が 2027-12-22 冬至', () => {
  assert.deepEqual(SOLAR_TERM_DATES[0], { date: '2026-12-22', id: 'toji' });
  assert.deepEqual(SOLAR_TERM_DATES[24], { date: '2027-12-22', id: 'toji' });
});

test('id の並びが冬至から冬至まで1周する', () => {
  const winterFirst = ['toji', 'shokan', 'daikan', ...TERM_ORDER.slice(0, 21)];
  const expected = [...winterFirst, 'toji'];
  assert.deepEqual(SOLAR_TERM_DATES.map((r) => r.id), expected);
});

test('隣り合う行の間隔が13〜17日（暦要項では14〜16日）', () => {
  for (let i = 1; i < SOLAR_TERM_DATES.length; i += 1) {
    const gap = diffDays(SOLAR_TERM_DATES[i - 1].date, SOLAR_TERM_DATES[i].date);
    assert.ok(gap >= 14 && gap <= 16, `${SOLAR_TERM_DATES[i].date}: ${gap}`);
  }
});

test('暦要項と照合した日付（境目に近い行を含む）', () => {
  const byId = new Map(SOLAR_TERM_DATES.slice(1).map((r) => [r.id, r.date]));
  assert.equal(byId.get('shokan'), '2027-01-05'); // 23:10
  assert.equal(byId.get('geshi'), '2027-06-21'); // 23:11
  assert.equal(byId.get('kanro'), '2027-10-08'); // 21:17
  assert.equal(byId.get('soko'), '2027-10-24'); // 00:33
  assert.equal(byId.get('ritto'), '2027-11-08'); // 00:39
});

test('季節の分け方: 24 id が4季に6つずつ', () => {
  const counts = {};
  for (const id of TERM_ORDER) counts[seasonOf(id)] = (counts[seasonOf(id)] ?? 0) + 1;
  assert.deepEqual(counts, { spring: 6, summer: 6, autumn: 6, winter: 6 });
  assert.equal(seasonOf('risshun'), 'spring');
  assert.equal(seasonOf('kokuu'), 'spring');
  assert.equal(seasonOf('rikka'), 'summer');
  assert.equal(seasonOf('taisho'), 'summer');
  assert.equal(seasonOf('risshu'), 'autumn');
  assert.equal(seasonOf('soko'), 'autumn');
  assert.equal(seasonOf('ritto'), 'winter');
  assert.equal(seasonOf('daikan'), 'winter');
  assert.equal(seasonOf('unknown'), null);
});

test('確認日の形', () => {
  assert.ok(isValidDate(SOLAR_TERM_CHECKED_ON));
});
