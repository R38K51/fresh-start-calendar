// 二十四節気の日付の表（日本時間の暦の日付）。年に1回、翌年の分を足す。
// 出典：国立天文台 暦計算室「暦要項」2026年版（冬至）、2027年版（そのほか）。
// 暦要項の HTML（Shift_JIS）を読んで機械で書き出した。手で打ち直さない。
// (C) 国立天文台

export const SOLAR_TERM_CHECKED_ON = '2026-12-09';

export const SOLAR_TERM_DATES = [
  { date: '2026-12-22', id: 'toji' },
  { date: '2027-01-05', id: 'shokan' },
  { date: '2027-01-20', id: 'daikan' },
  { date: '2027-02-04', id: 'risshun' },
  { date: '2027-02-19', id: 'usui' },
  { date: '2027-03-06', id: 'keichitsu' },
  { date: '2027-03-21', id: 'shunbun' },
  { date: '2027-04-05', id: 'seimei' },
  { date: '2027-04-20', id: 'kokuu' },
  { date: '2027-05-06', id: 'rikka' },
  { date: '2027-05-21', id: 'shoman' },
  { date: '2027-06-06', id: 'boshu' },
  { date: '2027-06-21', id: 'geshi' },
  { date: '2027-07-07', id: 'shosho_lesser' },
  { date: '2027-07-23', id: 'taisho' },
  { date: '2027-08-08', id: 'risshu' },
  { date: '2027-08-23', id: 'shosho_end' },
  { date: '2027-09-08', id: 'hakuro' },
  { date: '2027-09-23', id: 'shubun' },
  { date: '2027-10-08', id: 'kanro' },
  { date: '2027-10-24', id: 'soko' },
  { date: '2027-11-08', id: 'ritto' },
  { date: '2027-11-22', id: 'shosetsu' },
  { date: '2027-12-07', id: 'taisetsu' },
  { date: '2027-12-22', id: 'toji' },
];
