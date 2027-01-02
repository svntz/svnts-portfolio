import assert from 'node:assert/strict'
import { test } from 'node:test'
import { aboutPage } from '../about-page.js'
import { ROOMS } from '../src/data/rooms.js'
import { WORK, WORK_NOTE } from '../src/data/work.js'

test('the plain About page names every member and project, and whose work it was', () => {
  const html = aboutPage()
  for (const r of ROOMS) if (r.name) assert.ok(html.includes(`<h3>${r.name}</h3>`), r.name)
  for (const w of WORK) assert.ok(html.includes(w.title), w.title)
  assert.ok(html.includes(WORK_NOTE))
  assert.doesNotMatch(html, /undefined|null|\[object/)
})
