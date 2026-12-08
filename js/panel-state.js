import { addDays } from './dates.js';

/**
 * 再開パネルの状態を決める。
 * B 印の日 → C 今日か昨日に記録あり → A それ以外。習慣をまとめて見る。
 */
export function panelState(today, habits, starts) {
  const loggedToday = habits.some((h) => Object.hasOwn(h.marks, today));
  if (starts.includes(today)) return { state: 'B', loggedToday };
  const yesterday = addDays(today, -1);
  const loggedYesterday = habits.some((h) => Object.hasOwn(h.marks, yesterday));
  if (loggedToday || loggedYesterday) return { state: 'C', loggedToday };
  return { state: 'A', loggedToday };
}
