// 二十四節気の読み、英名、由来の1行。日付は solar-term-dates.js（毎年更新）に分けてある。
// 英名は設計者の案で、公式の統一名はない。由来の文は2026-12-09に国立天文台の説明（要約）と照らした。字の解説は一般の字義。
export const TERM_ORDER = [
  'risshun', 'usui', 'keichitsu', 'shunbun', 'seimei', 'kokuu',
  'rikka', 'shoman', 'boshu', 'geshi', 'shosho_lesser', 'taisho',
  'risshu', 'shosho_end', 'hakuro', 'shubun', 'kanro', 'soko',
  'ritto', 'shosetsu', 'taisetsu', 'toji', 'shokan', 'daikan',
];

const SEASONS = ['spring', 'summer', 'autumn', 'winter'];

export const TERM_TEXT = {
  risshun: { nameJa: '立春', readingJa: 'りっしゅん', nameEn: 'Risshun · Start of Spring', noteJa: '暦の上で春がはじまる日。', noteEn: "The calendar's first day of spring, even in deep cold." },
  usui: { nameJa: '雨水', readingJa: 'うすい', nameEn: 'Usui · Rainwater', noteJa: '雪が雨に変わり、氷が解けはじめるころ。', noteEn: 'Snow turns to rain and the ice begins to melt.' },
  keichitsu: { nameJa: '啓蟄', readingJa: 'けいちつ', nameEn: 'Keichitsu · Awakening of Insects', noteJa: '「啓」はひらく、「蟄」は土にこもる虫。冬ごもりの虫が出てくる。', noteEn: '“Kei” means to open, “chitsu” means hibernating insects. They come out.' },
  shunbun: { nameJa: '春分', readingJa: 'しゅんぶん', nameEn: 'Shunbun · Spring Equinox', noteJa: '昼と夜の長さがほぼ同じになる日。', noteEn: 'Day and night are almost equal in length.' },
  seimei: { nameJa: '清明', readingJa: 'せいめい', nameEn: 'Seimei · Clear and Bright', noteJa: '万物が清らかで明るく見えるころ。', noteEn: 'Everything looks clean and bright.' },
  kokuu: { nameJa: '穀雨', readingJa: 'こくう', nameEn: 'Kokuu · Grain Rain', noteJa: '穀物を育てる春の雨が降るころ。', noteEn: 'Spring rain that helps the grains grow.' },
  rikka: { nameJa: '立夏', readingJa: 'りっか', nameEn: 'Rikka · Start of Summer', noteJa: '暦の上で夏がはじまる日。', noteEn: "The calendar's first day of summer." },
  shoman: { nameJa: '小満', readingJa: 'しょうまん', nameEn: 'Shōman · Lesser Fullness', noteJa: '草木が育ち、生き物が満ちはじめる。', noteEn: 'Plants grow and the world starts to fill with life.' },
  boshu: { nameJa: '芒種', readingJa: 'ぼうしゅ', nameEn: 'Bōshu · Grain in Ear', noteJa: '「芒」は稲や麦の穂先のとげ。種をまくころ。', noteEn: '“Bō” is the awn on rice and wheat. Time to sow.' },
  geshi: { nameJa: '夏至', readingJa: 'げし', nameEn: 'Geshi · Summer Solstice', noteJa: '昼が一年でいちばん長い日。', noteEn: 'The longest day of the year.' },
  shosho_lesser: { nameJa: '小暑', readingJa: 'しょうしょ', nameEn: 'Shōsho · Lesser Heat', noteJa: '本格的な暑さがはじまるころ。', noteEn: 'The real heat begins.' },
  taisho: { nameJa: '大暑', readingJa: 'たいしょ', nameEn: 'Taisho · Greater Heat', noteJa: '一年でもっとも暑いころ。', noteEn: 'The hottest time of the year.' },
  risshu: { nameJa: '立秋', readingJa: 'りっしゅう', nameEn: 'Risshū · Start of Autumn', noteJa: '暦の上で秋がはじまる日。まだ暑い。', noteEn: "The calendar's first day of autumn, still in the heat." },
  shosho_end: { nameJa: '処暑', readingJa: 'しょしょ', nameEn: 'Shosho · End of Heat', noteJa: '「処」は止まる。暑さがおさまるころ。', noteEn: '“Sho” means to stop. The heat begins to ease.' },
  hakuro: { nameJa: '白露', readingJa: 'はくろ', nameEn: 'Hakuro · White Dew', noteJa: '草に白い露がつくころ。', noteEn: 'White dew gathers on the grass.' },
  shubun: { nameJa: '秋分', readingJa: 'しゅうぶん', nameEn: 'Shūbun · Autumn Equinox', noteJa: '昼と夜の長さがほぼ同じになる日。', noteEn: 'Day and night are almost equal in length.' },
  kanro: { nameJa: '寒露', readingJa: 'かんろ', nameEn: 'Kanro · Cold Dew', noteJa: '冷たい露がむすぶころ。', noteEn: 'The dew turns cold.' },
  soko: { nameJa: '霜降', readingJa: 'そうこう', nameEn: 'Sōkō · Frost Descends', noteJa: '霜がはじめて降りるころ。', noteEn: 'The first frost arrives.' },
  ritto: { nameJa: '立冬', readingJa: 'りっとう', nameEn: 'Rittō · Start of Winter', noteJa: '暦の上で冬がはじまる日。', noteEn: "The calendar's first day of winter." },
  shosetsu: { nameJa: '小雪', readingJa: 'しょうせつ', nameEn: 'Shōsetsu · Lesser Snow', noteJa: '雪がちらつきはじめるころ。', noteEn: 'Light snow begins to fall.' },
  taisetsu: { nameJa: '大雪', readingJa: 'たいせつ', nameEn: 'Taisetsu · Greater Snow', noteJa: '雪が本格的に降りはじめるころ。', noteEn: 'Heavy snow begins in earnest.' },
  toji: { nameJa: '冬至', readingJa: 'とうじ', nameEn: 'Tōji · Winter Solstice', noteJa: '昼が一年でいちばん短い日。', noteEn: 'The shortest day of the year.' },
  shokan: { nameJa: '小寒', readingJa: 'しょうかん', nameEn: 'Shōkan · Lesser Cold', noteJa: '「寒の入り」。寒さが厳しくなりはじめる。', noteEn: 'The “cold season” begins.' },
  daikan: { nameJa: '大寒', readingJa: 'だいかん', nameEn: 'Daikan · Greater Cold', noteJa: '一年でもっとも寒いころ。', noteEn: 'The coldest time of the year.' },
};

/** 立春〜穀雨＝春、立夏〜大暑＝夏、立秋〜霜降＝秋、立冬〜大寒＝冬 */
export function seasonOf(termId) {
  const index = TERM_ORDER.indexOf(termId);
  if (index < 0) return null;
  return SEASONS[Math.floor(index / 6)];
}

/** 画面に出す名前の行。日本語は「立冬（りっとう）」、英語は「立冬 Rittō · Start of Winter」 */
export function termTitle(termId, lang) {
  const t = TERM_TEXT[termId];
  return lang === 'ja' ? `${t.nameJa}（${t.readingJa}）` : `${t.nameJa} ${t.nameEn}`;
}

export function termNote(termId, lang) {
  const t = TERM_TEXT[termId];
  return lang === 'ja' ? t.noteJa : t.noteEn;
}
