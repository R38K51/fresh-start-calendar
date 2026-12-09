import { splitDate, weekday } from './dates.js';

const NB = '\u00a0'; // 数字と単位の間で折り返さないための空白

export const STRINGS = {
  ja: {
    title: '区切りカレンダー：途切れた日に、戻る日をひとつ決める',
    appName: '区切りカレンダー',
    tagline: '途切れた日に、戻る日をひとつ決める。',
    skipLink: '本文へ移動',
    langGroup: '言語',
    stateAHeading: '今日が、戻る日になります。',
    restartButton: '今日から再開',
    restartNote: '押すと今日に「はじまりの日」の印（赤い丸）が付きます。習慣は先に入れなくても再開できます。あとから入れて構いません。',
    stateBHeading: '今日がはじまりの日です',
    stateBWithHabits: '下の今日の分を押して、始めましょう。',
    stateBNoHabits: '習慣を1つ入れて、今日の分を押しましょう。',
    stateCHeading: '今日の記録をつけましょう',
    stateCLogged: '今日の分は記録しました。',
    undo: '取り消す',
    liveStartToday: '今日をはじまりの日にしました',
    candidatesHeading: '近い区切りから選ぶ',
    candidatesNote: '7日以内の区切りだけを出します。今日のままでも構いません。「この日にする」を選ぶと、その日のマスに「はじまりの日」の印（赤い丸）が付きます。',
    labelTomorrow: '明日',
    labelNextMonday: '次の月曜',
    labelMonthStart: '月初',
    labelSolarTerm: '二十四節気',
    labelJoiner: '・',
    inDays: 'あと{n}日',
    pickDay: 'この日にする',
    pickedDay: 'はじまりの日にしました',
    livePickedDay: '{date}をはじまりの日にしました',
    habitsHeading: '習慣の記録',
    statesHeading: '記録の付け方（3つの状態）',
    stateFull: '全部',
    stateMinimum: '最低ライン',
    stateNone: 'なし',
    stateMinimumNote: '半分塗りの丸。これだけはやった、という小さな分。例：ストレッチ1分。',
    habitsEmpty: '習慣はまだありません。3つまで入れられます。',
    nameLabel: '習慣の名前',
    namePlaceholder: '例：毎日ストレッチ…',
    add: '追加',
    remaining: 'あと{n}つ入れられます',
    habitsFull: '3つまで入れられます（いっぱいです）',
    edit: '編集',
    save: '保存',
    cancel: 'やめる',
    deleteHabit: 'この習慣を消す',
    deleteConfirm: 'この習慣と記録を消します。元に戻せません。',
    deleteDo: '消す',
    errorEmpty: '名前を入れてください。',
    errorLong: '20文字までです。',
    prevWeek: '前の週',
    nextWeek: '次の週',
    backToToday: '今日へ',
    dayLabel: '{date}、{state}。押すと{next}に変わります',
    dayLabelStart: '、はじまりの日',
    liveDay: '{date} {state}',
    weekGroup: '{name}、{from}から{to}',
    saveNote: '記録はこのブラウザの中にだけ保存します。外へ送りません。',
    sourceBefore: '二十四節気の日付は日本時間です。出典：国立天文台 暦要項（',
    sourceLink2026: '2026年版',
    sourceJoiner: '・',
    sourceLink2027: '2027年版',
    sourceAfter: '、確認日 {checked}）。(C) 国立天文台',
    termTableEnds: '節気の表は{year}年{month}月までです。',
    bannerUnsaved: 'この端末に保存できませんでした。ブラウザの設定（プライベートモードなど）を確認してください。このページを閉じると記録は消えます。',
    bannerCorrupt: '保存された記録を読めませんでした。新しく始めます。',
    bannerClose: '閉じる',
    noscript: 'このページは JavaScript が必要です。',
  },
  en: {
    title: 'Fresh Start Calendar: pick one day to come back',
    appName: 'Fresh Start Calendar',
    tagline: 'Pick one day to come back.',
    skipLink: 'Skip to content',
    langGroup: 'Language',
    stateAHeading: 'Today can be the day you come back.',
    restartButton: 'Restart today',
    restartNote: 'This puts the start-day mark (a red dot) on today. You do not need to add habits first; add them any time after.',
    stateBHeading: 'Today is your start day',
    stateBWithHabits: "Tap today's circle below to begin.",
    stateBNoHabits: "Add one habit, then tap today's circle.",
    stateCHeading: 'Log today',
    stateCLogged: 'Today is logged.',
    undo: 'Undo',
    liveStartToday: 'Today is set as your start day',
    candidatesHeading: 'Or pick a nearby fresh start',
    candidatesNote: 'Only dates within 7 days. Starting today is fine too. "Pick this day" puts the start-day mark (a red dot) on that day in the calendar.',
    labelTomorrow: 'Tomorrow',
    labelNextMonday: 'Next Monday',
    labelMonthStart: 'First of the month',
    labelSolarTerm: 'Solar term',
    labelJoiner: ' · ',
    inDays: `In${NB}{n}${NB}days`,
    pickDay: 'Pick this day',
    pickedDay: 'Set as your start day',
    livePickedDay: '{date} is set as your start day',
    habitsHeading: 'Habits',
    statesHeading: 'How to log (the three states)',
    stateFull: 'Done fully',
    stateMinimum: 'Minimum',
    stateNone: 'Not done',
    stateMinimumNote: 'The half-filled circle. The smallest version that still counts. Example: 1 minute of stretching.',
    habitsEmpty: 'No habits yet. You can add up to 3.',
    nameLabel: 'Habit name',
    namePlaceholder: 'e.g. Stretch every day…',
    add: 'Add',
    remaining: '{n} more allowed',
    habitsFull: 'Up to 3 habits (full)',
    edit: 'Edit',
    save: 'Save',
    cancel: 'Cancel',
    deleteHabit: 'Delete this habit',
    deleteConfirm: 'This deletes the habit and its records. It cannot be undone.',
    deleteDo: 'Delete',
    errorEmpty: 'Enter a name.',
    errorLong: 'Up to 20 characters.',
    prevWeek: 'Previous week',
    nextWeek: 'Next week',
    backToToday: 'Back to today',
    dayLabel: '{date}: {state}. Press to change to {next}',
    dayLabelStart: ', start day',
    liveDay: '{date} {state}',
    weekGroup: '{name}, {from} to {to}',
    saveNote: 'Saved only in this browser. Nothing is sent anywhere.',
    sourceBefore: 'Solar term dates are in Japan time. Source: National Astronomical Observatory of Japan, Rekiyoko (',
    sourceLink2026: '2026 edition',
    sourceJoiner: ', ',
    sourceLink2027: '2027 edition',
    sourceAfter: '; checked {checked}). (C) NAOJ',
    termTableEnds: 'The solar term table ends in {month} {year}.',
    bannerUnsaved: 'Could not save on this device. Check your browser settings (for example, private mode). Records will be lost when you close this page.',
    bannerCorrupt: 'Saved records could not be read. Starting fresh.',
    bannerClose: 'Close',
    noscript: 'This page needs JavaScript.',
  },
};

const WEEKDAY_JA = ['日', '月', '火', '水', '木', '金', '土'];
const WEEKDAY_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_EN_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** {name} の形の穴を埋める。 */
export function t(lang, key, params = {}) {
  const template = STRINGS[lang][key];
  return template.replace(/\{(\w+)\}/g, (_, name) => String(params[name]));
}

/** 12月9日（水） / Wed, Dec 9 */
export function formatDate(lang, dateStr) {
  const { month, day } = splitDate(dateStr);
  const wd = weekday(dateStr);
  if (lang === 'ja') return `${month}月${day}日（${WEEKDAY_JA[wd]}）`;
  return `${WEEKDAY_EN[wd]}, ${MONTH_EN[month - 1]} ${day}`;
}

/** 12月9日 / Dec 9（曜日なし） */
export function formatMonthDay(lang, dateStr) {
  const { month, day } = splitDate(dateStr);
  return lang === 'ja' ? `${month}月${day}日` : `${MONTH_EN[month - 1]} ${day}`;
}

/** 2026年12月8日（火） / Tue, Dec 8, 2026 */
export function formatDateWithYear(lang, dateStr) {
  const { year, month, day } = splitDate(dateStr);
  const wd = weekday(dateStr);
  if (lang === 'ja') return `${year}年${month}月${day}日（${WEEKDAY_JA[wd]}）`;
  return `${WEEKDAY_EN[wd]}, ${MONTH_EN[month - 1]} ${day}, ${year}`;
}

/** 日のマスの読み上げ用。12月8日 火曜日 / Tue, Dec 8 */
export function formatDateForLabel(lang, dateStr) {
  if (lang !== 'ja') return formatDate(lang, dateStr);
  const { month, day } = splitDate(dateStr);
  return `${month}月${day}日 ${WEEKDAY_JA[weekday(dateStr)]}曜日`;
}

/** 日付カード用。月と曜日（小）と日の数字に分ける。 */
export function dateBlockParts(lang, dateStr) {
  const { month, day } = splitDate(dateStr);
  const wd = weekday(dateStr);
  const top = lang === 'ja' ? `${month}月・${WEEKDAY_JA[wd]}` : `${MONTH_EN[month - 1]} · ${WEEKDAY_EN[wd]}`;
  return { top, day: String(day) };
}

export function weekdayShort(lang, dateStr) {
  const wd = weekday(dateStr);
  return lang === 'ja' ? WEEKDAY_JA[wd] : WEEKDAY_EN[wd];
}

export function monthName(lang, month) {
  return lang === 'ja' ? String(month) : MONTH_EN_FULL[month - 1];
}
