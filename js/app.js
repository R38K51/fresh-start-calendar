// 画面の組み立てとイベント。DOM と localStorage に触るのはこのファイルだけ。
// 利用者の入力文字（習慣の名前）は textContent でだけ入れる。innerHTML は使わない。
import { addDays, msUntilNextMidnight, splitDate, todayString } from './dates.js';
import { candidates } from './candidates.js';
import { panelState } from './panel-state.js';
import {
  MAX_HABITS, MAX_NAME_LENGTH, MARK_FULL, MARK_MINIMUM,
  addHabit, addStart, cycleMark, deleteHabit, nameLength, nextMark, removeStart, renameHabit, truncateName,
} from './model.js';
import { loadData, loadLang, saveData, saveLang } from './storage.js';
import {
  dateBlockParts, formatDate, formatDateForLabel, formatDateWithYear, formatMonthDay, hintText, monthName, t, STRINGS, weekdayShort,
} from './i18n.js';
import { SOLAR_TERM_CHECKED_ON, SOLAR_TERM_DATES } from './solar-term-dates.js';
import { seasonOf, termNote, termTitle } from './solar-term-text.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const getStorage = () => window.localStorage;
const termByDate = new Map(SOLAR_TERM_DATES.map((row) => [row.date, row.id]));
const lastTermDate = SOLAR_TERM_DATES[SOLAR_TERM_DATES.length - 1].date;

const loaded = loadData(getStorage);
const state = {
  lang: loadLang(getStorage, navigator.language),
  today: todayString(),
  data: loaded.data,
  saveFailed: loaded.status === 'unavailable',
  corruptBanner: loaded.status === 'corrupt',
  weekOffsets: {}, // 習慣の id → 何週前を見ているか（保存しない）
  hintDates: {}, // 習慣の id → 帯の下の1行が見ているマスの日付（保存しない。なければ今日）
  editing: null, // 編集中の習慣の id
  confirmingDelete: false,
  editDraft: '',
  editError: '',
};

const $ = (id) => document.getElementById(id);
// 追加フォームは、再開パネルと習慣の下の間を移る。作り直さない（入力中の文字を守る）ので、取り外されても持てるよう変数に持つ
const addForm = $('add-form');
const nameInput = $('habit-name');
const addHome = $('add-home');
const nameError = $('habit-name-error');
const tr = (key, params) => t(state.lang, key, params);

/* ---------- 小さな道具 ---------- */
function el(tag, { className, text, attrs = {}, on = {}, children = [] } = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  for (const [name, handler] of Object.entries(on)) node.addEventListener(name, handler);
  for (const child of children) node.append(child);
  return node;
}

function icon(symbolId, className) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', symbolId === 'sym-seal' ? '0 0 32 32' : '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  if (className) svg.setAttribute('class', className);
  const use = document.createElementNS(SVG_NS, 'use');
  use.setAttribute('href', `#${symbolId}`);
  svg.append(use);
  return svg;
}

function sealMark(small) {
  return el('span', { className: small ? 'seal-mark small' : 'seal-mark', children: [icon('sym-seal')] });
}

let announceTimer;
function announce(message) {
  const live = $('live');
  live.textContent = '';
  clearTimeout(announceTimer);
  // 同じ文が続いても読み上げられるよう、いったん空にしてから入れる
  announceTimer = setTimeout(() => { live.textContent = message; }, 50);
}

function focusByKey(...keys) {
  for (const key of keys) {
    const target = document.querySelector(`[data-key="${key}"]`);
    if (target && !target.disabled) {
      target.focus();
      return;
    }
  }
}

function currentFocusKey() {
  const active = document.activeElement;
  return active && active.dataset ? active.dataset.key : undefined;
}

/* ---------- 保存 ---------- */
// ほかのタブの変更を上書きしないよう、変更の前に保存を読み直す。
// 保存できない環境では、メモリ上の値で操作を続ける。
function mutate(change) {
  const result = loadData(getStorage);
  const useStored = !state.saveFailed && (result.status === 'ok' || result.status === 'empty');
  const base = useStored ? result.data : state.data;
  state.data = change(base);
  state.saveFailed = !saveData(getStorage, state.data);
}

/* ---------- 静的な文言 ---------- */
function applyStaticText() {
  document.documentElement.lang = state.lang;
  document.title = STRINGS[state.lang].title;
  for (const node of document.querySelectorAll('[data-i18n]')) node.textContent = tr(node.dataset.i18n);
  for (const node of document.querySelectorAll('[data-i18n-placeholder]')) node.setAttribute('placeholder', tr(node.dataset.i18nPlaceholder));
  for (const node of document.querySelectorAll('[data-i18n-aria]')) node.setAttribute('aria-label', tr(node.dataset.i18nAria));
  $('lang-ja').setAttribute('aria-pressed', String(state.lang === 'ja'));
  $('lang-en').setAttribute('aria-pressed', String(state.lang === 'en'));
  $('source-after').textContent = tr('sourceAfter', { checked: SOLAR_TERM_CHECKED_ON.replace(/-/g, '‑') });
}

function renderFooterNotice() {
  const notice = $('table-ends');
  const showNotice = state.today > addDays(lastTermDate, -7);
  notice.hidden = !showNotice;
  if (!showNotice) return;
  const { year, month } = splitDate(lastTermDate);
  notice.textContent = tr('termTableEnds', { year, month: monthName(state.lang, month) });
}

/* ---------- 注意の帯 ---------- */
function renderBanners() {
  const area = $('banners');
  area.replaceChildren();
  if (state.saveFailed) {
    area.append(el('div', { className: 'banner', children: [el('p', { text: tr('bannerUnsaved') })] }));
  }
  if (state.corruptBanner) {
    const close = el('button', {
      className: 'btn-close', text: tr('bannerClose'), attrs: { type: 'button' },
      on: { click: () => { state.corruptBanner = false; renderBanners(); $('main').focus(); } },
    });
    area.append(el('div', { className: 'banner', children: [el('p', { text: tr('bannerCorrupt') }), close] }));
  }
}

/* ---------- 再開パネルと近い区切り ---------- */
function renderResume() {
  const panel = $('resume');
  const { state: panelKind, loggedToday } = panelState(state.today, state.data.habits, state.data.starts);
  panel.replaceChildren();

  const heading = (key) => el('h2', { text: tr(key), attrs: { id: 'resume-heading', tabindex: '-1', 'data-key': 'panel-heading' } });

  if (panelKind === 'A') {
    panel.append(
      el('p', { className: 'muted', text: formatDateWithYear(state.lang, state.today) }),
      heading('stateAHeading'),
      el('button', {
        className: 'btn-hero', text: tr('restartButton'), attrs: { type: 'button', 'data-key': 'restart' },
        on: { click: () => startToday() },
      }),
      el('p', { className: 'muted', text: tr('restartNote') }),
    );
  } else if (panelKind === 'B') {
    panel.append(el('div', { className: 'state-b-head', children: [sealMark(true), heading('stateBHeading')] }));
    if (loggedToday) panel.append(el('p', { className: 'desc', text: tr('b.logged') }));
    else panel.append(stateBSteps());
    panel.append(el('button', {
      className: 'btn-text', text: tr('undo'), attrs: { type: 'button', 'data-key': 'undo-today' },
      on: { click: () => undoToday() },
    }));
  } else {
    panel.append(heading('stateCHeading'));
    if (loggedToday) panel.append(el('p', { className: 'desc', text: tr('stateCLogged') }));
  }
  renderCandidates(panelKind === 'A');
}

const DOT_WORD = { ja: '赤い丸', en: 'red dot' };

/** 状態 B の「次の一手」2段。習慣が0のときだけ、1段目に追加フォームを入れる。 */
function stateBSteps() {
  const hasHabits = state.data.habits.length > 0;
  const step1 = el('li', {
    className: hasHabits ? 'step done' : 'step',
    children: [el('span', { className: 'step-text', text: tr(hasHabits ? 'b.step1.done' : 'b.step1.empty') })],
  });
  if (!hasHabits) step1.append(addForm);

  const word = DOT_WORD[state.lang];
  const text = tr(hasHabits ? 'b.step2.ready' : 'b.step2.empty');
  const at = hasHabits ? text.indexOf(word) : -1;
  const step2Text = at < 0
    ? [text]
    : [text.slice(0, at), icon('sym-seal', 'seal-inline'), text.slice(at)];
  const step2 = el('li', {
    className: hasHabits ? 'step ready' : 'step pending',
    children: [el('span', { className: 'step-text', children: step2Text })],
  });
  return el('ol', { className: 'steps', children: [step1, step2] });
}

function startToday() {
  mutate((data) => addStart(data, state.today));
  renderAll();
  focusByKey('panel-heading');
  announce(tr('liveStartToday'));
}

function undoToday() {
  mutate((data) => removeStart(data, state.today));
  renderAll();
  focusByKey('panel-heading');
}

const LABEL_KEYS = {
  tomorrow: 'labelTomorrow', nextMonday: 'labelNextMonday', monthStart: 'labelMonthStart', solarTerm: 'labelSolarTerm',
};

function renderCandidates(visible) {
  const section = $('candidates');
  section.hidden = !visible;
  section.replaceChildren();
  if (!visible) return;

  const list = el('ul', { className: 'cand-list' });
  for (const cand of candidates(state.today, termByDate)) list.append(candidateItem(cand));
  section.append(
    el('h2', { text: tr('candidatesHeading'), attrs: { id: 'candidates-heading' } }),
    el('p', { className: 'muted', text: tr('candidatesNote') }),
    list,
  );
}

function candidateItem(cand) {
  const parts = dateBlockParts(state.lang, cand.date);
  const labelText = cand.labels.map((l) => tr(LABEL_KEYS[l])).join(tr('labelJoiner'));
  const info = el('div', { className: 'cand-info', children: [el('p', { className: 'cand-label', text: labelText })] });
  if (!cand.labels.includes('tomorrow')) {
    info.append(el('p', { className: 'muted', text: tr('inDays', { n: cand.offset }) }));
  }
  if (cand.termId) {
    const season = seasonOf(cand.termId);
    info.append(el('div', {
      className: 'term',
      children: [
        el('p', { className: 'term-title', children: [icon(`sym-${season}`), el('span', { text: termTitle(cand.termId, state.lang) })] }),
        el('p', { className: 'muted', text: termNote(cand.termId, state.lang) }),
      ],
    }));
  }

  const picked = state.data.starts.includes(cand.date);
  const action = picked
    ? el('div', {
      className: 'cand-done',
      children: [
        sealMark(true),
        el('span', { className: 'text', text: tr('pickedDay') }),
        el('button', {
          className: 'btn-text', text: tr('undo'), attrs: { type: 'button', 'data-key': `cand-${cand.date}` },
          on: { click: () => setCandidate(cand.date, false) },
        }),
      ],
    })
    : el('button', {
      className: 'btn-outline', text: tr('pickDay'), attrs: { type: 'button', 'data-key': `cand-${cand.date}` },
      on: { click: () => setCandidate(cand.date, true) },
    });

  return el('li', {
    className: 'cand',
    children: [
      el('div', {
        className: 'cand-top',
        children: [
          el('div', { className: 'date-block', children: [el('span', { className: 'md', text: parts.top }), el('span', { className: 'num', text: parts.day })] }),
          info,
        ],
      }),
      action,
    ],
  });
}

function setCandidate(date, picked) {
  mutate((data) => (picked ? addStart(data, date) : removeStart(data, date)));
  renderAll();
  focusByKey(`cand-${date}`);
  if (picked) announce(tr('livePickedDay', { date: formatDate(state.lang, date) }));
}

/* ---------- 習慣 ---------- */
function stateKey(mark) {
  if (mark === MARK_FULL) return 'stateFull';
  if (mark === MARK_MINIMUM) return 'stateMinimum';
  return 'stateNone';
}

function markSymbol(mark) {
  if (mark === MARK_FULL) return 'sym-full';
  if (mark === MARK_MINIMUM) return 'sym-min';
  return 'sym-none';
}

/** 日のマスの見た目と読み上げを、いまの記録に合わせる。押した直後に、その場で呼ぶ。 */
function paintDayCell(button, habit, date) {
  const mark = habit.marks[date];
  const isStart = state.data.starts.includes(date);
  let label = tr('dayLabel', {
    date: formatDateForLabel(state.lang, date),
    state: tr(stateKey(mark)),
    next: tr(stateKey(nextMark(mark))),
  });
  if (isStart) label += tr('dayLabelStart');
  button.setAttribute('aria-label', label);
  button.classList.toggle('is-start', isStart);
  button.querySelector('use').setAttribute('href', `#${markSymbol(mark)}`);
}

function dayCell(habit, date, showHint) {
  const button = el('button', {
    className: 'day',
    attrs: { type: 'button', 'data-key': `day-${habit.id}-${date}` },
    children: [
      el('span', { className: 'dow', text: weekdayShort(state.lang, date), attrs: { 'aria-hidden': 'true' } }),
      el('span', { className: 'num', text: String(splitDate(date).day), attrs: { 'aria-hidden': 'true' } }),
      el('span', { className: 'mark', children: [icon('sym-none')] }),
      icon('sym-seal', 'seal-dot'),
    ],
  });
  if (date === state.today) button.setAttribute('aria-current', 'date');
  paintDayCell(button, habit, date);
  button.addEventListener('click', () => {
    mutate((data) => cycleMark(data, habit.id, date));
    const updated = state.data.habits.find((h) => h.id === habit.id);
    paintDayCell(button, updated, date);
    showHint(date);
    // フォーカスはマスに残し、パネルだけ作り直す（今日の記録で状態 A → C になるため）
    renderResume();
    renderBanners();
    announce(tr('liveDay', { date: formatMonthDay(state.lang, date), state: tr(stateKey(updated.marks[date])) }));
  });
  button.addEventListener('focus', () => showHint(date));
  return button;
}

/** 帯の上の「押すたびに」の順番の行。minNote は1枚目のカードだけ。 */
function sequenceRow(showMinNote) {
  const item = (symbol, key, withArrow) => el('li', {
    className: 'seq-item',
    children: [
      icon(symbol, 'seq-mark'),
      el('span', { text: tr(key) }),
      ...(withArrow ? [el('span', { className: 'seq-arrow', text: '→', attrs: { 'aria-hidden': 'true' } })] : []),
    ],
  });
  const list = el('ol', {
    className: 'seq', attrs: { 'aria-label': tr('seq.aria') },
    children: [
      el('li', { className: 'seq-lead', text: tr('seq.lead') }),
      item('sym-none', 'stateNone', true),
      item('sym-full', 'stateFull', true),
      item('sym-min', 'stateMinimum', false),
    ],
  });
  if (!showMinNote) return [list];
  const note = el('p', { className: 'seq-note', children: [icon('sym-min', 'seq-mark'), el('span', { text: tr('seq.minNote') })] });
  return [list, note];
}

/** 帯の真下の1行。表示専用（読み上げはマスの aria-label が持つ）。 */
function hintRow() {
  return el('p', {
    className: 'day-hint', attrs: { 'aria-hidden': 'true' },
    children: [el('span', { className: 'day-hint-tri' }), el('span', { className: 'day-hint-text' })],
  });
}

function habitCard(habit, index) {
  const offset = state.weekOffsets[habit.id] ?? 0;
  const newest = addDays(state.today, -7 * offset);
  const dates = Array.from({ length: 7 }, (_, i) => addDays(newest, i - 6));
  const editing = state.editing === habit.id;

  const head = el('div', {
    className: 'habit-head',
    children: [
      el('h3', { text: habit.name }),
      ...(editing ? [] : [el('button', {
        className: 'btn-text', text: tr('edit'), attrs: { type: 'button', 'data-key': `edit-${habit.id}` },
        on: { click: () => openEdit(habit) },
      })]),
    ],
  });

  const hint = hintRow();
  const showHint = (date) => {
    state.hintDates[habit.id] = date;
    const current = state.data.habits.find((h) => h.id === habit.id) ?? habit;
    const shown = dates.includes(date) ? date : dates[dates.length - 1];
    hint.querySelector('.day-hint-text').textContent = hintText(state.lang, shown, current.marks[shown]);
    hint.style.setProperty('--col', String(dates.indexOf(shown)));
  };

  const week = el('div', {
    className: 'week',
    attrs: {
      role: 'group',
      'aria-label': tr('weekGroup', { name: habit.name, from: formatMonthDay(state.lang, dates[0]), to: formatMonthDay(state.lang, dates[6]) }),
    },
    children: dates.map((date) => dayCell(habit, date, showHint)),
  });

  const nav = el('div', {
    className: 'week-nav',
    children: [
      el('button', {
        className: 'btn-outline', text: tr('prevWeek'), attrs: { type: 'button', 'data-key': `prev-${habit.id}` },
        on: { click: () => moveWeek(habit.id, offset + 1, `prev-${habit.id}`) },
      }),
      el('button', {
        className: 'btn-outline', text: tr('nextWeek'),
        attrs: { type: 'button', 'data-key': `next-${habit.id}`, ...(offset === 0 ? { disabled: '' } : {}) },
        on: { click: () => moveWeek(habit.id, offset - 1, `next-${habit.id}`) },
      }),
      ...(offset > 0 ? [el('button', {
        className: 'btn-text', text: tr('backToToday'), attrs: { type: 'button', 'data-key': `today-${habit.id}` },
        on: { click: () => moveWeek(habit.id, 0, `prev-${habit.id}`) },
      })] : []),
    ],
  });

  const card = el('section', { className: 'habit-card', children: [head] });
  if (editing) card.append(editForm(habit));
  card.append(...sequenceRow(index === 0), week, hint, nav);
  showHint(dates.includes(state.hintDates[habit.id]) ? state.hintDates[habit.id] : state.today);
  return card;
}

function moveWeek(habitId, offset, focusKey) {
  state.weekOffsets[habitId] = Math.max(0, offset);
  renderHabits();
  focusByKey(focusKey, `prev-${habitId}`);
}

function openEdit(habit) {
  state.editing = habit.id;
  state.confirmingDelete = false;
  state.editDraft = habit.name;
  state.editError = '';
  renderHabits();
  focusByKey(`edit-input-${habit.id}`);
}

function closeEdit(habitId) {
  state.editing = null;
  state.confirmingDelete = false;
  state.editError = '';
  renderHabits();
  focusByKey(`edit-${habitId}`);
}

function editForm(habit) {
  if (state.confirmingDelete) return deleteConfirm(habit);

  const errorId = `edit-error-${habit.id}`;
  const input = el('input', {
    attrs: {
      type: 'text', id: `edit-input-${habit.id}`, 'data-key': `edit-input-${habit.id}`, autocomplete: 'off',
      enterkeyhint: 'done', 'aria-label': tr('nameLabel'), 'aria-describedby': errorId,
      ...(state.editError ? { 'aria-invalid': 'true' } : {}),
    },
  });
  input.value = state.editDraft;
  const error = el('p', { className: 'error', text: state.editError ? tr(state.editError) : '', attrs: { id: errorId } });
  watchNameInput(input, error, (value) => { state.editDraft = value; });

  const form = el('form', {
    className: 'edit-form', attrs: { novalidate: '' },
    on: { submit: (event) => { event.preventDefault(); saveEdit(habit); } },
    children: [
      input, error,
      el('div', {
        className: 'edit-actions',
        children: [
          el('button', { className: 'btn-outline', text: tr('save'), attrs: { type: 'submit', 'data-key': `save-${habit.id}` } }),
          el('button', {
            className: 'btn-outline', text: tr('cancel'), attrs: { type: 'button', 'data-key': `cancel-${habit.id}` },
            on: { click: () => closeEdit(habit.id) },
          }),
          el('button', {
            className: 'btn-text', text: tr('deleteHabit'), attrs: { type: 'button', 'data-key': `delete-${habit.id}` },
            on: { click: () => { state.confirmingDelete = true; renderHabits(); focusByKey(`confirm-cancel-${habit.id}`); } },
          }),
        ],
      }),
    ],
  });
  return form;
}

function deleteConfirm(habit) {
  return el('div', {
    className: 'confirm', attrs: { role: 'group', 'aria-label': tr('deleteHabit') },
    children: [
      el('p', { text: tr('deleteConfirm') }),
      el('div', {
        className: 'edit-actions',
        children: [
          el('button', {
            className: 'btn-danger', text: tr('deleteDo'), attrs: { type: 'button', 'data-key': `confirm-delete-${habit.id}` },
            on: { click: () => removeHabit(habit) },
          }),
          el('button', {
            className: 'btn-outline', text: tr('cancel'), attrs: { type: 'button', 'data-key': `confirm-cancel-${habit.id}` },
            on: { click: () => { state.confirmingDelete = false; renderHabits(); focusByKey(`delete-${habit.id}`); } },
          }),
        ],
      }),
    ],
  });
}

function removeHabit(habit) {
  mutate((data) => deleteHabit(data, habit.id));
  delete state.weekOffsets[habit.id];
  state.editing = null;
  state.confirmingDelete = false;
  renderAll();
  nameInput.focus();
}

function saveEdit(habit) {
  const input = document.querySelector(`[data-key="edit-input-${habit.id}"]`);
  const result = renameHabit(state.data, habit.id, input.value);
  if (!result.ok) {
    state.editError = result.error === 'empty' ? 'errorEmpty' : 'errorLong';
    renderHabits();
    focusByKey(`edit-input-${habit.id}`);
    return;
  }
  mutate((data) => renameHabit(data, habit.id, input.value).data);
  state.editing = null;
  state.editError = '';
  renderAll();
  focusByKey(`edit-${habit.id}`);
}

/**
 * 名前の入力に20文字の上限をかける。maxlength 属性は UTF-16 で数えるので使わない。
 * 日本語入力の変換中は切らず、確定時（compositionend）に切る。
 */
function watchNameInput(input, errorNode, onValue) {
  let composing = false;
  const enforce = () => {
    if (composing) return;
    if (nameLength(input.value) > MAX_NAME_LENGTH) {
      input.value = truncateName(input.value);
      errorNode.textContent = tr('errorLong');
      input.setAttribute('aria-invalid', 'true');
    } else if (errorNode.textContent !== '') {
      errorNode.textContent = '';
      input.removeAttribute('aria-invalid');
    }
    onValue(input.value);
  };
  input.addEventListener('compositionstart', () => { composing = true; });
  input.addEventListener('compositionend', () => { composing = false; enforce(); });
  input.addEventListener('input', enforce);
}

function renderHabits() {
  const { habits } = state.data;
  const list = $('habit-list');
  list.replaceChildren(...habits.map((habit, index) => habitCard(habit, index)));

  const full = habits.length >= MAX_HABITS;
  $('habits-empty').hidden = habits.length !== 0;
  $('habits-full').hidden = !full;
  addForm.hidden = full;
  // 習慣が0で状態 B のときは、再開パネルの中にある（renderResume が入れた）。それ以外は元の場所へ戻す
  if (!addForm.isConnected) addHome.append(addForm);
  const hint = $('habit-name-hint');
  const remaining = MAX_HABITS - habits.length;
  hint.textContent = habits.length === 0 ? '' : tr('remaining', { n: remaining });
}

function submitNewHabit(event) {
  event.preventDefault();
  const input = nameInput;
  const error = nameError;
  const result = addHabit(state.data, input.value);
  if (!result.ok) {
    error.textContent = result.error === 'empty' ? tr('errorEmpty') : tr('errorLong');
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    return;
  }
  const newId = result.data.habits[result.data.habits.length - 1].id;
  const addedFromPanel = state.data.habits.length === 0;
  mutate((data) => addHabit(data, input.value).data);
  input.value = '';
  error.textContent = '';
  input.removeAttribute('aria-invalid');
  renderAll();
  // パネルの中の入力欄は消え、3つになっても入力欄が消えるので、フォーカスを今日のマスに移す
  if (addedFromPanel || state.data.habits.length >= MAX_HABITS) {
    focusByKey(`day-${newId}-${state.today}`);
    // 画面の下に出たカードでも、今日のマスと帯の下の1行が見えるようにする
    document.querySelector(`[data-key="day-${newId}-${state.today}"]`)?.scrollIntoView({ block: 'nearest' });
  } else input.focus();
}

/* ---------- 全体 ---------- */
function renderAll() {
  const key = currentFocusKey();
  const caret = document.activeElement === nameInput ? [nameInput.selectionStart, nameInput.selectionEnd] : null;
  renderBanners();
  renderResume();
  renderHabits();
  renderFooterNotice();
  if (key) focusByKey(key);
  if (caret && document.activeElement === nameInput) nameInput.setSelectionRange(...caret);
}

function refreshToday() {
  const now = todayString();
  if (now === state.today) return;
  state.today = now;
  renderAll();
}

let midnightTimer;
function armMidnightTimer() {
  clearTimeout(midnightTimer);
  // バックグラウンドでタイマーが遅れても、前面に戻ったときの再計算で追いつく
  midnightTimer = setTimeout(() => { refreshToday(); armMidnightTimer(); }, msUntilNextMidnight() + 500);
}

function setLang(lang) {
  if (lang === state.lang) return;
  state.lang = lang;
  saveLang(getStorage, lang);
  applyStaticText();
  renderAll();
  nameError.textContent = '';
  nameInput.removeAttribute('aria-invalid');
}

function start() {
  applyStaticText();
  $('lang-ja').addEventListener('click', () => setLang('ja'));
  $('lang-en').addEventListener('click', () => setLang('en'));
  watchNameInput(nameInput, nameError, () => {});
  addForm.addEventListener('submit', submitNewHabit);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshToday(); });
  window.addEventListener('pageshow', refreshToday);
  renderAll();
  armMidnightTimer();
}

start();
