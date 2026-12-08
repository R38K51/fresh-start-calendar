import { test } from 'node:test';
import assert from 'node:assert/strict';
import { panelState } from '../js/panel-state.js';
import { addStart, removeStart } from '../js/model.js';

const TODAY = '2026-12-08';
const habit = (marks) => ({ id: 'h1', name: 'テスト', marks });

test('習慣が0 → A', () => {
  assert.deepEqual(panelState(TODAY, [], []), { state: 'A', loggedToday: false });
});

test('習慣あり、記録なし → A', () => {
  assert.equal(panelState(TODAY, [habit({})], []).state, 'A');
});

test('今日だけに記録 → C（今日記録あり）', () => {
  assert.deepEqual(panelState(TODAY, [habit({ [TODAY]: 1 })], []), { state: 'C', loggedToday: true });
});

test('昨日だけに記録 → C（今日記録なし）', () => {
  assert.deepEqual(panelState(TODAY, [habit({ '2026-12-07': 1 })], []), { state: 'C', loggedToday: false });
});

test('2日前だけ → A', () => {
  assert.equal(panelState(TODAY, [habit({ '2026-12-06': 1 })], []).state, 'A');
});

test('全部（1）と最低ライン（2）の両方が記録あり', () => {
  assert.equal(panelState(TODAY, [habit({ [TODAY]: 1 })], []).state, 'C');
  assert.equal(panelState(TODAY, [habit({ [TODAY]: 2 })], []).state, 'C');
});

test('2つの習慣のうち1つだけ昨日に記録 → C', () => {
  const habits = [habit({}), { id: 'h2', name: 'もう1つ', marks: { '2026-12-07': 2 } }];
  assert.equal(panelState(TODAY, habits, []).state, 'C');
});

test('今日が印の日 → B（記録があっても B）', () => {
  assert.equal(panelState(TODAY, [], [TODAY]).state, 'B');
  assert.deepEqual(panelState(TODAY, [habit({ [TODAY]: 1 })], [TODAY]), { state: 'B', loggedToday: true });
});

test('月またぎ、年またぎの「昨日」', () => {
  assert.equal(panelState('2026-12-01', [habit({ '2026-11-30': 1 })], []).state, 'C');
  assert.equal(panelState('2027-01-01', [habit({ '2026-12-31': 1 })], []).state, 'C');
});

test('印を未来の日にしても A のまま', () => {
  assert.equal(panelState(TODAY, [], ['2026-12-14']).state, 'A');
});

test('印を取り消すと A か C に戻る', () => {
  const base = { v: 1, nextHabitId: 2, habits: [habit({ [TODAY]: 1 })], starts: [] };
  const marked = addStart(base, TODAY);
  assert.equal(panelState(TODAY, marked.habits, marked.starts).state, 'B');
  const undone = removeStart(marked, TODAY);
  assert.equal(panelState(TODAY, undone.habits, undone.starts).state, 'C');
  const empty = removeStart(addStart({ ...base, habits: [] }, TODAY), TODAY);
  assert.equal(panelState(TODAY, empty.habits, empty.starts).state, 'A');
});
