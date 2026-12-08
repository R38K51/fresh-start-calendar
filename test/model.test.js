import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addHabit, addStart, cycleMark, deleteHabit, emptyData, removeStart, renameHabit, validateName,
} from '../js/model.js';

const withHabit = (name = 'ストレッチ') => addHabit(emptyData(), name).data;

test('3状態の巡回: なし → 全部 → 最低ライン → なし。「なし」でキーが消える', () => {
  let data = withHabit();
  data = cycleMark(data, 'h1', '2026-12-08');
  assert.equal(data.habits[0].marks['2026-12-08'], 1);
  data = cycleMark(data, 'h1', '2026-12-08');
  assert.equal(data.habits[0].marks['2026-12-08'], 2);
  data = cycleMark(data, 'h1', '2026-12-08');
  assert.equal('2026-12-08' in data.habits[0].marks, false);
});

test('習慣は3つまで', () => {
  let data = emptyData();
  for (const name of ['a', 'b', 'c']) data = addHabit(data, name).data;
  const fourth = addHabit(data, 'd');
  assert.deepEqual([fourth.ok, fourth.error], [false, 'full']);
  assert.equal(data.habits.length, 3);
});

test('名前: 前後の空白を除く、空は拒否、20文字は可、21文字は拒否', () => {
  assert.equal(addHabit(emptyData(), '  散歩  ').data.habits[0].name, '散歩');
  assert.equal(addHabit(emptyData(), '   ').error, 'empty');
  assert.equal(addHabit(emptyData(), '').error, 'empty');
  assert.equal(validateName('あ'.repeat(20)).ok, true);
  assert.equal(validateName('あ'.repeat(21)).error, 'long');
});

test('名前: 絵文字を1文字と数える', () => {
  assert.equal(validateName('🙂'.repeat(20)).ok, true);
  assert.equal(validateName('🙂'.repeat(21)).ok, false);
});

test('改名', () => {
  const data = withHabit();
  const renamed = renameHabit(data, 'h1', '  読書 ');
  assert.equal(renamed.data.habits[0].name, '読書');
  assert.equal(renameHabit(data, 'h1', '').error, 'empty');
  assert.equal(renameHabit(data, 'h1', 'x'.repeat(21)).error, 'long');
});

test('消す: marks も消え、消したあとの id を再利用しない', () => {
  let data = withHabit('a');
  data = cycleMark(data, 'h1', '2026-12-08');
  data = deleteHabit(data, 'h1');
  assert.deepEqual(data.habits, []);
  data = addHabit(data, 'b').data;
  assert.equal(data.habits[0].id, 'h2');
  assert.deepEqual(data.habits[0].marks, {});
});

test('印: 重複なし、昇順、取り消し', () => {
  let data = emptyData();
  data = addStart(data, '2026-12-14');
  data = addStart(data, '2026-12-08');
  data = addStart(data, '2026-12-14');
  assert.deepEqual(data.starts, ['2026-12-08', '2026-12-14']);
  data = removeStart(data, '2026-12-08');
  assert.deepEqual(data.starts, ['2026-12-14']);
});

test('元の値を書き換えない', () => {
  const data = withHabit();
  const snapshot = JSON.stringify(data);
  cycleMark(data, 'h1', '2026-12-08');
  addStart(data, '2026-12-08');
  renameHabit(data, 'h1', '別名');
  deleteHabit(data, 'h1');
  addHabit(data, 'もう1つ');
  assert.equal(JSON.stringify(data), snapshot);
});
