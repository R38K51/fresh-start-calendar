import { isValidDate } from './dates.js';
import { MAX_HABITS, MAX_NAME_LENGTH, emptyData, nameLength } from './model.js';

export const DATA_KEY = 'kugiri.v1.data';
export const BROKEN_KEY = 'kugiri.v1.data.broken';
export const LANG_KEY = 'kugiri.v1.lang';

// storage は localStorage を返す関数。触るだけで例外になる環境（禁止設定など）があるため、
// 値ではなく関数で受けて、例外を中で受け止める。

/** 全体の形が違うときは null。部分的に悪いところは捨てて、読めた分を返す。 */
function sanitize(parsed) {
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
  if (parsed.v !== 1 || !Array.isArray(parsed.habits) || !Array.isArray(parsed.starts)) return null;

  const habits = [];
  for (const raw of parsed.habits) {
    if (habits.length >= MAX_HABITS) break;
    if (raw === null || typeof raw !== 'object') continue;
    if (typeof raw.id !== 'string' || !/^h\d+$/.test(raw.id)) continue;
    if (habits.some((h) => h.id === raw.id)) continue;
    if (typeof raw.name !== 'string') continue;
    const name = raw.name.trim();
    if (name === '' || nameLength(name) > MAX_NAME_LENGTH) continue;
    const marks = {};
    if (raw.marks !== null && typeof raw.marks === 'object' && !Array.isArray(raw.marks)) {
      for (const [date, value] of Object.entries(raw.marks)) {
        if (isValidDate(date) && (value === 1 || value === 2)) marks[date] = value;
      }
    }
    habits.push({ id: raw.id, name, marks });
  }

  const starts = [...new Set(parsed.starts.filter((d) => isValidDate(d)))].sort();

  // id を再利用しないため、既存の id より大きい値を保つ
  const highestId = habits.reduce((max, h) => Math.max(max, Number(h.id.slice(1))), 0);
  const stored = Number.isInteger(parsed.nextHabitId) ? parsed.nextHabitId : 1;
  const nextHabitId = Math.max(stored, highestId + 1, 1);

  return { v: 1, nextHabitId, habits, starts };
}

/**
 * @returns {{ data: object, status: 'ok' | 'empty' | 'corrupt' | 'unavailable' }}
 */
export function loadData(getStorage) {
  let raw;
  let storage;
  try {
    storage = getStorage();
    raw = storage.getItem(DATA_KEY);
  } catch {
    return { data: emptyData(), status: 'unavailable' };
  }
  if (raw === null) return { data: emptyData(), status: 'empty' };

  let data = null;
  try {
    data = sanitize(JSON.parse(raw));
  } catch {
    data = null;
  }
  if (data) return { data, status: 'ok' };

  // 上書きして記録を失わないよう、壊れた文字列を1つだけ控える（すでにあれば残す）
  try {
    if (storage.getItem(BROKEN_KEY) === null) storage.setItem(BROKEN_KEY, raw);
  } catch {
    // 控えられなくても、空で始める
  }
  return { data: emptyData(), status: 'corrupt' };
}

/** 失敗（容量、禁止）しても例外を出さず false を返す。 */
export function saveData(getStorage, data) {
  try {
    getStorage().setItem(DATA_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

/** 保存された選択を優先し、なければブラウザの言語（ja で始まれば日本語、ほかは英語）。 */
export function resolveLang(stored, browserLang) {
  if (stored === 'ja' || stored === 'en') return stored;
  return typeof browserLang === 'string' && browserLang.toLowerCase().startsWith('ja') ? 'ja' : 'en';
}

export function loadLang(getStorage, browserLang) {
  let stored = null;
  try {
    stored = getStorage().getItem(LANG_KEY);
  } catch {
    stored = null;
  }
  return resolveLang(stored, browserLang);
}

export function saveLang(getStorage, lang) {
  try {
    getStorage().setItem(LANG_KEY, lang);
    return true;
  } catch {
    return false;
  }
}
