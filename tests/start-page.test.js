import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
const html = read('index.html')
const app = read('src/App.jsx')

// index.html shows the menu and headline before the JavaScript has loaded.
test('the first picture in index.html says the same as App.jsx', () => {
  const inHtml = [...html.matchAll(/<li><a href="([^"]+)">([^<]+)<\/a><\/li>/g)].map((m) => m.slice(1))
  const inApp = [...app.matchAll(/\{ href: '([^']+)', label: '([^']+)'/g)].map((m) => m.slice(1))
  assert.ok(inApp.length >= 3)
  assert.deepEqual(inHtml, inApp)
  const headline = html.match(/<h1 class="hero__title">([^<]+)<\/h1>/)[1]
  assert.ok(app.includes(`</span>${headline}\n`), headline)
})
