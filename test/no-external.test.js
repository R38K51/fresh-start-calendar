import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const files = ['index.html', ...readdirSync(new URL('css/', root)).map((f) => `css/${f}`), ...readdirSync(new URL('js/', root)).map((f) => `js/${f}`)];

const FORBIDDEN = [
  /fetch\(/, /XMLHttpRequest/, /WebSocket/, /sendBeacon/, /<script[^>]*src="http/i, /@import/, /url\(\s*['"]?http/i,
  /<link[^>]*href="http/i, /\.innerHTML/, /\beval\(/, /\balert\(/, /\bconfirm\(/,
];

test('外部への通信や危険な書き方がない', () => {
  for (const file of files) {
    const text = readFileSync(new URL(file, root), 'utf8');
    for (const pattern of FORBIDDEN) assert.ok(!pattern.test(text), `${file}: ${pattern}`);
  }
});

test('外部へのリンクは出典の <a href> だけ', () => {
  const html = readFileSync(new URL('index.html', root), 'utf8');
  const links = [...html.matchAll(/href="(https?:[^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(links, [
    'https://eco.mtk.nao.ac.jp/koyomi/yoko/2026/rekiyou262.html',
    'https://eco.mtk.nao.ac.jp/koyomi/yoko/2027/rekiyou272.html',
  ]);
});

test("CSP に connect-src 'none' があり、インラインの style と script がない", () => {
  const html = readFileSync(new URL('index.html', root), 'utf8');
  assert.ok(html.includes("connect-src 'none'"));
  assert.ok(!/\sstyle="/.test(html));
  assert.ok(!/<script(?![^>]*\ssrc=)[^>]*>/.test(html));
});

test('パスは相対（/ で始まる絶対パスを使わない）', () => {
  const html = readFileSync(new URL('index.html', root), 'utf8');
  assert.ok(!/(?:src|href)="\/[^/]/.test(html));
  assert.ok(html.includes('./js/app.js'));
});
