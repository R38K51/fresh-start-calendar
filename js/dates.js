// 日付は文字列 'YYYY-MM-DD' で扱う。端末の時刻帯や夏時間に左右されないよう、
// 計算は UTC の日数で行う（UTC には夏時間がなく、1日は必ず 86400000ms）。
const MS_PER_DAY = 86400000;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function toUtcMs(dateStr) {
  const [, y, m, d] = DATE_PATTERN.exec(dateStr);
  return Date.UTC(Number(y), Number(m) - 1, Number(d));
}

function fromUtcMs(ms) {
  const d = new Date(ms);
  const y = String(d.getUTCFullYear()).padStart(4, '0');
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function isValidDate(str) {
  if (typeof str !== 'string') return false;
  const match = DATE_PATTERN.exec(str);
  if (!match) return false;
  // 2月30日のような日は、変換して戻すと別の日になるので弾ける
  return fromUtcMs(toUtcMs(str)) === str;
}

export function addDays(dateStr, days) {
  return fromUtcMs(toUtcMs(dateStr) + days * MS_PER_DAY);
}

/** b - a の日数 */
export function diffDays(a, b) {
  return Math.round((toUtcMs(b) - toUtcMs(a)) / MS_PER_DAY);
}

/** 0=日 … 6=土 */
export function weekday(dateStr) {
  return new Date(toUtcMs(dateStr)).getUTCDay();
}

export function splitDate(dateStr) {
  const [, y, m, d] = DATE_PATTERN.exec(dateStr);
  return { year: Number(y), month: Number(m), day: Number(d) };
}

/** 端末の日付（ローカルの値）。時刻帯の影響を受けるのは、ここだけ。 */
export function todayString(now = new Date()) {
  const y = String(now.getFullYear()).padStart(4, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** 次の端末の0時までのミリ秒。0時をまたぐタイマー用。ローカル計算はここだけ。 */
export function msUntilNextMidnight(now = new Date()) {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return next - now;
}
