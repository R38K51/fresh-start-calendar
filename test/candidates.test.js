import { test } from 'node:test';
import assert from 'node:assert/strict';
import { candidates } from '../js/candidates.js';
import { SOLAR_TERM_DATES } from '../js/solar-term-dates.js';

const terms = new Map(SOLAR_TERM_DATES.map((r) => [r.date, r.id]));
const summary = (today, map = terms) => candidates(today, map).map((c) => [c.date, c.labels.join('+')]);

test('今日 2026-12-08（火）: 明日と次の月曜の2枚。冬至は出ない', () => {
  assert.deepEqual(summary('2026-12-08'), [['2026-12-09', 'tomorrow'], ['2026-12-14', 'nextMonday']]);
});

test('今日 2026-12-26（土）: 明日と月初。月曜は月初に譲る', () => {
  assert.deepEqual(summary('2026-12-26'), [['2026-12-27', 'tomorrow'], ['2027-01-01', 'monthStart']]);
});

test('今日が日曜: 明日が月曜なら「明日・次の月曜」が1枚、2枚目は範囲内の節気', () => {
  // 2026-12-13（日）→ 12-14 が月曜。12-20 までに節気はなく、月初もない
  assert.deepEqual(summary('2026-12-13'), [['2026-12-14', 'tomorrow+nextMonday']]);
  // 2026-12-20（日）→ 12-21 月曜、12-22 冬至
  assert.deepEqual(summary('2026-12-20'), [['2026-12-21', 'tomorrow+nextMonday'], ['2026-12-22', 'solarTerm']]);
});

test('今日 2026-12-15（火）: 月曜 12-21 より冬至 12-22 が先に選ばれる', () => {
  const result = candidates('2026-12-15', terms);
  assert.deepEqual(result.map((c) => c.date), ['2026-12-16', '2026-12-22']);
  assert.equal(result[1].termId, 'toji');
});

test('今日 2026-12-31（木）: 「明日・月初」と 01-05 小寒（月曜 01-04 より先）', () => {
  const result = candidates('2026-12-31', terms);
  assert.deepEqual(result.map((c) => [c.date, c.labels.join('+')]), [['2027-01-01', 'tomorrow+monthStart'], ['2027-01-05', 'solarTerm']]);
  assert.equal(result[1].termId, 'shokan');
});

test('今日 2027-01-31（日）: 「明日・次の月曜・月初」の1枚、2枚目は 02-04 立春', () => {
  const result = candidates('2027-01-31', terms);
  assert.deepEqual(result.map((c) => [c.date, c.labels.join('+')]), [['2027-02-01', 'tomorrow+nextMonday+monthStart'], ['2027-02-04', 'solarTerm']]);
});

test('今日 2027-11-07（日）: 11-08 が「明日・次の月曜・二十四節気」の1枚だけ', () => {
  // 11-08 が立冬。7日後（11-14）までに月初と別の節気はない
  const result = candidates('2027-11-07', terms);
  assert.equal(result.length, 1);
  assert.deepEqual(result[0].labels, ['tomorrow', 'nextMonday', 'solarTerm']);
  assert.equal(result[0].termId, 'ritto');
});

test('範囲の端: ちょうど7日後は入り、8日後は入らない', () => {
  const inside = new Map([['2026-12-15', 'toji']]); // 今日 12-08 の7日後
  assert.ok(candidates('2026-12-08', inside).some((c) => c.date === '2026-12-15'));
  const outside = new Map([['2026-12-16', 'toji']]); // 8日後
  assert.ok(!candidates('2026-12-08', outside).some((c) => c.date === '2026-12-16'));
});

test('今日が月曜: 次の月曜は7日後', () => {
  // 2026-12-14 は月曜。次の月曜は 12-21。月初も節気もないので2枚目になる
  const result = candidates('2026-12-14', new Map());
  assert.deepEqual(result.map((c) => c.date), ['2026-12-15', '2026-12-21']);
  assert.equal(result[1].offset, 7);
});

test('節気の表が空（表を超えた年）でもエラーにならず、ほかが出る', () => {
  const result = candidates('2028-06-14', new Map());
  assert.equal(result.length, 2);
  assert.deepEqual(result[0].labels, ['tomorrow']);
  assert.deepEqual(result[1].labels, ['nextMonday']);
});

test('明日が必ず先頭で、日付の昇順、ラベルの順が固定', () => {
  for (let i = 0; i < 400; i += 1) {
    const today = new Date(Date.UTC(2026, 11, 1) + i * 86400000).toISOString().slice(0, 10);
    const result = candidates(today, terms);
    assert.ok(result.length >= 1 && result.length <= 2, today);
    assert.equal(result[0].offset, 1, today);
    assert.ok(result[0].labels.includes('tomorrow'), today);
    if (result.length === 2) assert.ok(result[0].date < result[1].date, today);
    const order = ['tomorrow', 'nextMonday', 'monthStart', 'solarTerm'];
    for (const c of result) {
      const indexes = c.labels.map((l) => order.indexOf(l));
      assert.deepEqual(indexes, [...indexes].sort((a, b) => a - b), today);
    }
  }
});
