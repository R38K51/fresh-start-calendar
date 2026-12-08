// 習慣と記録の変更。元の値は書き換えず、新しい値を返す。
export const MAX_HABITS = 3;
export const MAX_NAME_LENGTH = 20;
export const MARK_FULL = 1;
export const MARK_MINIMUM = 2;

export function emptyData() {
  return { v: 1, nextHabitId: 1, habits: [], starts: [] };
}

/** コードポイントの数（絵文字は1文字）。 */
export function nameLength(name) {
  return [...name].length;
}

/** 20文字を超えた分を切る。 */
export function truncateName(name) {
  return [...name].slice(0, MAX_NAME_LENGTH).join('');
}

/** @returns {{ ok: true, name: string } | { ok: false, error: 'empty' | 'long' }} */
export function validateName(rawName) {
  const name = rawName.trim();
  if (name === '') return { ok: false, error: 'empty' };
  if (nameLength(name) > MAX_NAME_LENGTH) return { ok: false, error: 'long' };
  return { ok: true, name };
}

/** @returns {{ ok: true, data: object } | { ok: false, error: 'empty' | 'long' | 'full' }} */
export function addHabit(data, rawName) {
  if (data.habits.length >= MAX_HABITS) return { ok: false, error: 'full' };
  const checked = validateName(rawName);
  if (!checked.ok) return checked;
  const habit = { id: `h${data.nextHabitId}`, name: checked.name, marks: {} };
  return {
    ok: true,
    data: { ...data, nextHabitId: data.nextHabitId + 1, habits: [...data.habits, habit] },
  };
}

export function renameHabit(data, id, rawName) {
  const checked = validateName(rawName);
  if (!checked.ok) return checked;
  const habits = data.habits.map((h) => (h.id === id ? { ...h, name: checked.name } : h));
  return { ok: true, data: { ...data, habits } };
}

export function deleteHabit(data, id) {
  return { ...data, habits: data.habits.filter((h) => h.id !== id) };
}

/** なし → 全部 → 最低ライン → なし。「なし」は記録のキーを消す。 */
export function nextMark(current) {
  if (current === MARK_FULL) return MARK_MINIMUM;
  if (current === MARK_MINIMUM) return undefined;
  return MARK_FULL;
}

export function cycleMark(data, id, date) {
  const habits = data.habits.map((h) => {
    if (h.id !== id) return h;
    const marks = { ...h.marks };
    const next = nextMark(marks[date]);
    if (next === undefined) delete marks[date];
    else marks[date] = next;
    return { ...h, marks };
  });
  return { ...data, habits };
}

export function addStart(data, date) {
  if (data.starts.includes(date)) return data;
  return { ...data, starts: [...data.starts, date].sort() };
}

export function removeStart(data, date) {
  return { ...data, starts: data.starts.filter((d) => d !== date) };
}
