import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  STRINGS, dateBlockParts, formatDate, formatDateForLabel, formatDateWithYear, formatMonthDay, monthName, t,
} from '../js/i18n.js';
import { TERM_ORDER, TERM_TEXT, termTitle } from '../js/solar-term-text.js';
import { SOLAR_TERM_DATES } from '../js/solar-term-dates.js';

test('文言のキーが日英で同じで、空の文言がない', () => {
  assert.deepEqual(Object.keys(STRINGS.ja).sort(), Object.keys(STRINGS.en).sort());
  for (const lang of ['ja', 'en']) {
    for (const [key, value] of Object.entries(STRINGS[lang])) {
      assert.ok(typeof value === 'string' && value !== '', `${lang}.${key}`);
    }
  }
});

test('穴（{name}）が日英で同じ', () => {
  const holes = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');
  for (const key of Object.keys(STRINGS.ja)) assert.equal(holes(STRINGS.ja[key]), holes(STRINGS.en[key]), key);
});

test('節気24種の文言が両言語にそろい、表のすべての id に文言がある', () => {
  assert.equal(TERM_ORDER.length, 24);
  assert.deepEqual(Object.keys(TERM_TEXT).sort(), [...TERM_ORDER].sort());
  for (const [id, text] of Object.entries(TERM_TEXT)) {
    for (const field of ['nameJa', 'readingJa', 'nameEn', 'noteJa', 'noteEn']) {
      assert.ok(text[field] && text[field].length > 0, `${id}.${field}`);
    }
  }
  for (const row of SOLAR_TERM_DATES) assert.ok(TERM_TEXT[row.id], row.id);
});

test('節気の名前の行', () => {
  assert.equal(termTitle('ritto', 'ja'), '立冬（りっとう）');
  assert.equal(termTitle('ritto', 'en'), '立冬 Rittō · Start of Winter');
});

test('日付の書式', () => {
  assert.equal(formatDate('ja', '2026-12-09'), '12月9日（水）');
  assert.equal(formatDate('en', '2026-12-09'), 'Wed, Dec 9');
  assert.equal(formatDateWithYear('ja', '2026-12-08'), '2026年12月8日（火）');
  assert.equal(formatDateWithYear('en', '2026-12-08'), 'Tue, Dec 8, 2026');
  assert.equal(formatMonthDay('ja', '2026-12-08'), '12月8日');
  assert.equal(formatMonthDay('en', '2026-12-08'), 'Dec 8');
  assert.equal(formatDateForLabel('ja', '2026-12-08'), '12月8日 火曜日');
  assert.equal(formatDateForLabel('en', '2026-12-08'), 'Tue, Dec 8');
  assert.deepEqual(dateBlockParts('ja', '2026-12-09'), { top: '12月・水', day: '9' });
  assert.equal(monthName('en', 12), 'December');
});

test('文言の穴埋めと、設計書の見本', () => {
  assert.equal(t('ja', 'dayLabel', { date: '12月8日 火曜日', state: '全部', next: '最低ライン' }), '12月8日 火曜日、全部。押すと最低ラインに変わります');
  assert.equal(t('en', 'dayLabel', { date: 'Tue, Dec 8', state: 'Done fully', next: 'Minimum' }), 'Tue, Dec 8: Done fully. Press to change to Minimum');
  assert.equal(t('ja', 'inDays', { n: 3 }), 'あと3日');
  assert.equal(t('en', 'inDays', { n: 3 }), 'In 3 days'); // 数字と単位の間は折り返さない空白
  assert.equal(t('ja', 'livePickedDay', { date: formatDate('ja', '2026-12-14') }), '12月14日（月）をはじまりの日にしました');
  assert.equal(t('en', 'livePickedDay', { date: formatDate('en', '2026-12-14') }), 'Mon, Dec 14 is set as your start day'); // 設計書の見本は「Dec 14 (Mon)」だが、英語の日付の書式（Wed, Dec 9）にそろえた
});

test('入力例が省略記号1文字で終わり、... を使わない', () => {
  assert.ok(STRINGS.ja.namePlaceholder.endsWith('…'));
  assert.ok(STRINGS.en.namePlaceholder.endsWith('…'));
  for (const lang of ['ja', 'en']) {
    for (const [key, value] of Object.entries(STRINGS[lang])) assert.ok(!value.includes('...'), `${lang}.${key}`);
  }
});

test('英語の引用符は曲がった形', () => {
  for (const [id, text] of Object.entries(TERM_TEXT)) assert.ok(!text.noteEn.includes('"'), id);
  assert.ok(TERM_TEXT.keichitsu.noteEn.includes('“Kei”'));
});

test('画面に YYYY-MM-DD の置き換え忘れが残っていない', () => {
  for (const file of ['../index.html', '../js/app.js', '../js/i18n.js', '../js/solar-term-dates.js']) {
    const text = readFileSync(new URL(file, import.meta.url), 'utf8');
    assert.ok(!text.includes('YYYY-MM-DD'), file);
  }
});

test('帯の下の1行の文（日英、3つの状態）', async () => {
  const { hintText } = await import('../js/i18n.js');
  assert.equal(hintText('ja', '2026-12-08', undefined), '12月8日：なし。押すと「全部」になります。');
  assert.equal(hintText('ja', '2026-12-08', 1), '12月8日：全部。押すと「最低ライン」になります。');
  assert.equal(hintText('ja', '2026-12-08', 2), '12月8日：最低ライン。押すと「なし」に戻ります。');
  assert.equal(hintText('en', '2026-12-08', undefined), 'Dec 8: Not done. Tap for “Done fully”.');
  assert.equal(hintText('en', '2026-12-08', 1), 'Dec 8: Done fully. Tap for “Minimum”.');
  assert.equal(hintText('en', '2026-12-08', 2), 'Dec 8: Minimum. Tap to clear.');
});

test('画面の文言に「印」「近い区切り」が残っていない。削除したキーがない', () => {
  for (const lang of ['ja', 'en']) {
    for (const key of ['statesHeading', 'stateBWithHabits', 'stateBNoHabits', 'stateMinimumNote']) assert.ok(!(key in STRINGS[lang]), key);
  }
  for (const [key, value] of Object.entries(STRINGS.ja)) {
    if (key === 'liveStartToday') continue; // 生きた領域は変えない
    assert.ok(!value.includes('印') && !value.includes('近い区切り'), key);
  }
});
