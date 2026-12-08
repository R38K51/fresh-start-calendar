import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BROKEN_KEY, DATA_KEY, LANG_KEY, loadData, loadLang, resolveLang, saveData, saveLang,
} from '../js/storage.js';
import { addHabit, emptyData } from '../js/model.js';

function fakeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    map,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
  };
}

test('キーなし → empty', () => {
  const ls = fakeStorage();
  const result = loadData(() => ls);
  assert.equal(result.status, 'empty');
  assert.deepEqual(result.data, emptyData());
});

test('保存して読む（往復）', () => {
  const ls = fakeStorage();
  const data = { ...addHabit(emptyData(), '散歩').data, starts: ['2026-12-08'] };
  data.habits[0].marks = { '2026-12-07': 1, '2026-12-08': 2 };
  assert.equal(saveData(() => ls, data), true);
  const result = loadData(() => ls);
  assert.equal(result.status, 'ok');
  assert.deepEqual(result.data, data);
});

test('壊れた JSON → corrupt、控えのキーに元の文字列が残る', () => {
  const ls = fakeStorage({ [DATA_KEY]: '{broken' });
  const result = loadData(() => ls);
  assert.equal(result.status, 'corrupt');
  assert.deepEqual(result.data, emptyData());
  assert.equal(ls.map.get(BROKEN_KEY), '{broken');
});

test('控えは1つだけ。すでにあれば上書きしない', () => {
  const ls = fakeStorage({ [DATA_KEY]: '{second', [BROKEN_KEY]: '{first' });
  loadData(() => ls);
  assert.equal(ls.map.get(BROKEN_KEY), '{first');
});

test('v が2 → corrupt（古い版の画面は壊さず控える）', () => {
  const raw = JSON.stringify({ v: 2, nextHabitId: 1, habits: [], starts: [] });
  const ls = fakeStorage({ [DATA_KEY]: raw });
  assert.equal(loadData(() => ls).status, 'corrupt');
  assert.equal(ls.map.get(BROKEN_KEY), raw);
});

test('形が違う → corrupt', () => {
  for (const raw of ['[]', '"x"', 'null', '{"v":1}', '{"v":1,"habits":{},"starts":[]}', '{"v":1,"habits":[],"starts":"x"}']) {
    assert.equal(loadData(() => fakeStorage({ [DATA_KEY]: raw })).status, 'corrupt', raw);
  }
});

test('習慣が4つ入っていれば3つに切る', () => {
  const habits = ['a', 'b', 'c', 'd'].map((name, i) => ({ id: `h${i + 1}`, name, marks: {} }));
  const raw = JSON.stringify({ v: 1, nextHabitId: 5, habits, starts: [] });
  const result = loadData(() => fakeStorage({ [DATA_KEY]: raw }));
  assert.equal(result.status, 'ok');
  assert.deepEqual(result.data.habits.map((h) => h.id), ['h1', 'h2', 'h3']);
});

test('不正な日付のキーと値は捨てる', () => {
  const marks = { '2026-12-08': 1, '2026-12-09': 2, '2027-02-30': 1, '2026-12-10': 3, '2026-12-11': 0, '2026-12-12': 'x', abc: 1 };
  const raw = JSON.stringify({
    v: 1, nextHabitId: 2, habits: [{ id: 'h1', name: 'a', marks }], starts: ['2026-12-14', '2026-12-08', '2026-12-14', '2027-02-30', 5],
  });
  const result = loadData(() => fakeStorage({ [DATA_KEY]: raw }));
  assert.equal(result.status, 'ok');
  assert.deepEqual(result.data.habits[0].marks, { '2026-12-08': 1, '2026-12-09': 2 });
  assert.deepEqual(result.data.starts, ['2026-12-08', '2026-12-14']);
});

test('名前が不正な習慣は捨てる。nextHabitId は既存の id より大きく保つ', () => {
  const raw = JSON.stringify({
    v: 1, nextHabitId: 1,
    habits: [{ id: 'h7', name: 'ok', marks: {} }, { id: 'h8', name: '', marks: {} }, { id: 'h9', name: 'x'.repeat(21), marks: {} }, { id: 'h10', name: 5, marks: {} }],
    starts: [],
  });
  const result = loadData(() => fakeStorage({ [DATA_KEY]: raw }));
  assert.deepEqual(result.data.habits.map((h) => h.id), ['h7']);
  assert.equal(result.data.nextHabitId, 8);
});

test('setItem が例外 → saveData は false', () => {
  const ls = { getItem: () => null, setItem: () => { throw new Error('quota'); } };
  assert.equal(saveData(() => ls, emptyData()), false);
});

test('localStorage に触るだけで例外 → unavailable', () => {
  const result = loadData(() => { throw new Error('denied'); });
  assert.equal(result.status, 'unavailable');
  assert.deepEqual(result.data, emptyData());
  assert.equal(saveData(() => { throw new Error('denied'); }, emptyData()), false);
});

test('言語: 保存なし → ブラウザの言語で決まる', () => {
  assert.equal(resolveLang(null, 'ja-JP'), 'ja');
  assert.equal(resolveLang(null, 'ja'), 'ja');
  assert.equal(resolveLang(null, 'en-US'), 'en');
  assert.equal(resolveLang(null, ''), 'en');
  assert.equal(resolveLang(null, undefined), 'en');
});

test('言語: 保存された選択が優先。壊れた値は無視', () => {
  assert.equal(resolveLang('en', 'ja-JP'), 'en');
  assert.equal(resolveLang('ja', 'en-US'), 'ja');
  assert.equal(resolveLang('fr', 'en-US'), 'en');
});

test('言語の保存と読み出し。記録が壊れていても言語は残る', () => {
  const ls = fakeStorage({ [DATA_KEY]: '{broken' });
  assert.equal(saveLang(() => ls, 'en'), true);
  assert.equal(ls.map.get(LANG_KEY), 'en');
  assert.equal(loadLang(() => ls, 'ja-JP'), 'en');
  assert.equal(loadLang(() => { throw new Error('denied'); }, 'ja-JP'), 'ja');
});
