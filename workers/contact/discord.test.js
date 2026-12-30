import assert from 'node:assert/strict'
import { afterEach, mock, test } from 'node:test'
import { alert, alertBody } from './discord.js'

const values = { name: 'Ana', email: 'ana@example.com', company: '', topics: 'Game', message: 'Hello there, team' }

afterEach(() => mock.restoreAll())

test('shows the message and leaves out the address and empty fields', () => {
  const body = alertBody('SVNTS', values)
  assert.equal(body.embeds[0].description, 'Hello there, team')
  assert.deepEqual(body.embeds[0].fields.map((f) => f.name), ['Name', 'Topics'])
  assert.ok(!JSON.stringify(body).includes('ana@example.com'))
})

test('visitor text pings nobody and cannot hide a link', () => {
  const body = alertBody('SVNTS', { ...values, message: '@everyone [safe](https://bad.example)' })
  assert.deepEqual(body.allowed_mentions, { parse: [] })
  assert.equal(body.embeds[0].description, '@everyone \\[safe\\]\\(https://bad.example\\)')
})

test('the longest form fits the limits of Discord', () => {
  const [embed] = alertBody('SVNTS', { name: '*'.repeat(100), company: '*'.repeat(150), topics: '*'.repeat(200), message: '😀'.repeat(2500) }).embeds
  assert.equal([...embed.description].length, 301)
  assert.ok(embed.description.length <= 4096 && embed.fields.every((f) => f.value.length <= 1024))
})

test('does nothing without a webhook, and never throws', async () => {
  mock.method(console, 'warn', () => {})
  const post = mock.method(globalThis, 'fetch', async () => new Response(null, { status: 500 }))
  await alert(undefined, 'SVNTS', values)
  assert.equal(post.mock.callCount(), 0)
  await alert('https://discord.example/x', 'SVNTS', values)
  assert.equal(post.mock.callCount(), 1)
  post.mock.mockImplementation(async () => { throw new TypeError('offline') })
  await alert('https://discord.example/x', 'SVNTS', values)
})
