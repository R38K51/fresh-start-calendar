import { addDays, splitDate, weekday } from './dates.js';

const WINDOW_DAYS = 7;

/**
 * 近い区切りの候補を最大2枚返す（日付の昇順）。
 * 明日から7日後まで（両端を含む）で、ラベルのある日が対象。
 * 1枚目は必ず明日。2枚目は「月初・節気」のある最も近い日、なければ次の月曜。
 * @param {string} today
 * @param {Map<string,string>} termByDate 日付 → 節気 id。空でもよい（表を超えた年）
 */
export function candidates(today, termByDate) {
  const days = [];
  for (let offset = 1; offset <= WINDOW_DAYS; offset += 1) {
    const date = addDays(today, offset);
    const labels = [];
    if (offset === 1) labels.push('tomorrow');
    if (weekday(date) === 1) labels.push('nextMonday');
    if (splitDate(date).day === 1) labels.push('monthStart');
    const termId = termByDate.get(date);
    if (termId) labels.push('solarTerm');
    if (labels.length === 0) continue;
    const entry = { date, offset, labels };
    if (termId) entry.termId = termId;
    days.push(entry);
  }

  const first = days[0]; // 明日は必ずラベルを持つ
  const rest = days.slice(1);
  const special = rest.find((e) => e.labels.includes('monthStart') || e.labels.includes('solarTerm'));
  const second = special ?? rest[0];
  return second ? [first, second] : [first];
}
