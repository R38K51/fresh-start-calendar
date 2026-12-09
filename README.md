<div align="center">

# Fresh Start Calendar

**When a habit streak breaks, pick one day to start again. No streak counts, no guilt.**<br>
**習慣が途切れた日に、再開する日をひとつ決めるカレンダーです。連続日数は数えません。**

[![Live page](https://img.shields.io/badge/live-GitHub%20Pages-2f6f62.svg)](https://r38k51.github.io/fresh-start-calendar/)
[![Static page](https://img.shields.io/badge/page-static%20HTML-blue.svg)](#english)
[![No dependencies](https://img.shields.io/badge/dependencies-none-green.svg)](#english)
[![Languages: EN / JA](https://img.shields.io/badge/languages-EN%20%2F%20JA-orange.svg)](#english)
[![License: MIT](https://img.shields.io/badge/license-MIT-lightgrey.svg)](LICENSE)

[English](#english) · [日本語](#日本語) · [Live page / 公開ページ](https://r38k51.github.io/fresh-start-calendar/)

<img src="docs/screenshots/ja-d.png" alt="Desktop view with sample records: the restart panel and the habit week strip / 記録の見本を入れたパソコン画面：再開パネルと習慣の週の帯" width="720">

</div>

---

<a id="english"></a>

## English

[日本語はこちら](#日本語)

A single static page for restarting a habit. When you open it, it offers one button: "start again today". You can also choose a nearby fresh start, such as tomorrow, next Monday, the first of the month, or one of the 24 solar terms. The chosen day is marked with a red circle. Below that you record up to three habits, one day at a time. The page is not affiliated with any research group or institution. English and Japanese can be switched on the page. Checked in Chromium at phone and desktop widths. Safari and Firefox are not checked.

**Live page:** https://r38k51.github.io/fresh-start-calendar/

### Features

- **One main button.** "Start again today" puts a "fresh start" mark on today. You can add habits later.
- **Nearby fresh starts.** Of tomorrow, next Monday, the first of the month and the solar terms, those that fall within 7 days are offered. Choose one with one tap, and undo it if you change your mind.
- **24 solar terms.** Each term shows its name, reading, English name, a one-line origin and a small seasonal drawing. Dates follow the Calendar Summary of the National Astronomical Observatory of Japan, and the table runs up to the winter solstice of December 2027.
- **Habit records.** Up to three habits, each with a 7-day strip. Tap a day to cycle: done, minimum, none. The "minimum" state is for days when you did only a little.
- **No streak counts.** There are no streak numbers, notifications, logins, ads or analytics.
- **Private.** Records are kept only in your browser (localStorage) and are never sent anywhere. The page makes no external requests.
- **English and Japanese**, usable on a phone and on a desktop.

### Why this design

The idea comes from research on "fresh start" moments. Dai, Milkman & Riis (2014) found that people are more likely to pursue their goals (for example, gym visits) right after a temporal landmark such as the start of a week, a month or a new year. Koo et al. (2020) found that effort on the current task can drop as such a landmark approaches. These are tendencies reported in studies, not a promise that this page will work for you.

### Screenshots

![Desktop view](docs/screenshots/ja-d.png)

![Phone view](docs/screenshots/ja-m.png)

The screenshots show the Japanese page with made-up sample records. No personal data is involved.

### Requirements

- A modern browser with JavaScript turned on.
- Node 22 or later, only to run the tests. The page has no dependencies and no build step.

### Run locally

```sh
python -m http.server 8000
```

Then open `http://localhost:8000/`. Opening the file directly (`file://`) is not supported, because the page uses ES modules.

### Tests

```sh
npm test
```

### FAQ and limits

- Where is my data? Only in this browser on this device. Clearing the site data in your browser deletes it. There is no export or sync.
- Solar term dates are in Japan Standard Time. The source is the Calendar Summary of the National Astronomical Observatory of Japan (2026 and 2027 editions). The table ends at the winter solstice of December 2027, and the page tells you when that is near.
- The page does not claim that a fresh start works for everyone.
- In Safari, records may be deleted if you do not open this page for about 7 days of Safari use. Adding the page to your home screen makes this less likely.
- GitHub Pages, which hosts this page, may log visitors' IP addresses. See [What is GitHub Pages?](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

### License

[MIT](LICENSE). Copyright (c) 2026 R38K51.

---

<a id="日本語"></a>

## 日本語

[English](#english)

習慣を再開するための、1枚だけのウェブページです。開くと「今日から再開」というボタンが出ます。明日、次の月曜日、月初、二十四節気など、7日以内の近い区切りの日を選ぶこともできます。選んだ日には赤い丸の印が付きます。その下で、習慣を3つまで、1日ずつ記録します。このページは、研究機関や団体とは関係がありません。表示は日本語と英語で切り替えられます。動作を確かめたのは Chromium（スマホ幅とパソコン幅）だけです。Safari と Firefox では確かめていません。

**公開ページ：** https://r38k51.github.io/fresh-start-calendar/

### 特徴

- **主なボタンは1つ。** 「今日から再開」を押すと、今日に「はじまりの日」の印が付きます。習慣はあとから入れても構いません。
- **近い区切り。** 明日、次の月曜日、月初、二十四節気のうち、7日以内に来る日を選べます。1回押すだけで決まり、気が変わったら取り消せます。
- **二十四節気。** 節気ごとに、名前、読み、英語名、1行の由来、季節の小さな線画を表示します。日付は国立天文台の暦要項に合わせてあり、2027年12月の冬至までの表です。
- **習慣の記録。** 習慣を3つまで登録でき、それぞれに7日分の帯が付きます。日を押すと、全部、最低ライン、なしの順に変わります。「最低ライン」は、少しだけできた日に使います。
- **連続日数は数えません。** 連続日数の表示、通知、ログイン、広告、解析ツールはありません。
- **データは外へ送りません。** 記録はこのブラウザの中（localStorage）にだけ保存します。ページは外部へ通信しません。
- **日本語版と英語版**があり、スマホでもパソコンでも使えます。

### 作りの考え方

「区切り（フレッシュスタート）」の研究をもとにしています。Dai、Milkman、Riis（2014）は、週、月、年の始まりなどの区切りの直後に、目標に向けた行動（運動など）が増える傾向があると報告しました。Koo ら（2020）は、そうした区切りが近づくと、今取り組んでいることへの努力が下がることがあると報告しました。これらは研究で見つかった傾向で、このページで必ず続けられると約束するものではありません。

### 画面

![パソコン画面](docs/screenshots/ja-d.png)

![スマホ画面](docs/screenshots/ja-m.png)

画面は日本語版で、記録は見本として作った架空のものです。個人情報は写っていません。

### 必要なもの

- 新しめのブラウザ。JavaScript を有効にしてください。
- Node 22 以上は、テストを実行するときだけ必要です。ページ自体は依存パッケージがなく、ビルドも不要です。

### 手元で動かす

```sh
python -m http.server 8000
```

そのあと `http://localhost:8000/` を開きます。このページは ES モジュールを使うため、ファイルを直接開く方法（`file://`）には対応していません。

### テスト

```sh
npm test
```

### よくある質問と制限

- データはどこに保存されますか。この端末のこのブラウザの中だけです。ブラウザのサイトデータを消すと、記録も消えます。書き出しや同期の機能はありません。
- 二十四節気の日付は日本時間です。出典は国立天文台の暦要項（2026年版と2027年版）です。表は2027年12月の冬至までで、終わりが近づくとページに知らせが出ます。
- 区切りを使えば誰でも習慣が続く、というものではありません。
- Safari では、このページを7日ほど（Safari を使った日で数えて）開かないと、ブラウザが記録を消すことがあります。ホーム画面に追加して使うと、この消え方は起きにくくなります。
- このページを配信している GitHub Pages は、訪問者の IP アドレスを記録することがあります。詳しくは [What is GitHub Pages?](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) を見てください。

### ライセンス

[MIT](LICENSE)。Copyright (c) 2026 R38K51。
