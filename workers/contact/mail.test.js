import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { test } from 'node:test'
import { clean, compose, LIMITS } from './mail.js'

const form = { name: 'Ana', email: 'ana@example.com', message: 'Hello there, team' }
const site = { name: 'Ric portfolio' }
const subjectOf = (mail) => mail.match(/^Subject: (.*)$/m)[1]
const decode = (text) => Buffer.from(text, 'base64').toString()

test('accepts a good form and refuses a bad one', () => {
  assert.equal(clean(form).name, 'Ana')
  for (const bad of [{ name: ' ' }, { email: 'ana@example' }, { email: '<ana@example.com>' }, { email: 'ana@example.com,' }, { message: 'short' }, { website: 'x' }, { name: ['a'] }])
    assert.equal(clean({ ...form, ...bad }), null, JSON.stringify(bad))
})

test('each field may be as long as its limit, and no longer', () => {
  for (const [key, max] of Object.entries(LIMITS)) {
    const text = key === 'email' ? `${'a'.repeat(max - 12)}@example.com` : 'a'.repeat(max)
    assert.ok(clean({ ...form, [key]: text }), key)
    assert.equal(clean({ ...form, [key]: `a${text}` }), null, key)
  }
})

test('a visitor cannot add mail headers', () => {
  assert.equal(clean({ ...form, email: 'ana@example.com\r\nBcc: x@example.com' }), null)
  const mail = compose(site, clean({ ...form, name: 'Ana\r\nBcc: x@example.com', message: 'Hello there\r\nBcc: x@example.com' }), 'to@example.com')
  assert.equal(/^Bcc/im.test(mail), false)
  assert.equal(mail.split('\r\n\r\n').length, 2)
})

test('a long name in any language fits one encoded word and is not cut inside a letter', () => {
  for (const name of ['김'.repeat(40), '😀'.repeat(40), 'é'.repeat(100), 'Ana']) {
    const subject = subjectOf(compose(site, clean({ ...form, name }), 'to@example.com'))
    assert.ok(subject.length <= 75, `${subject.length}`)
    assert.ok(`Ric portfolio: ${name}`.startsWith(decode(subject.slice(10, -2))))
  }
})

test('the message arrives whole, and replies reach the visitor', () => {
  const mail = compose({ name: 'SVNTS', shared: true }, clean({ ...form, company: 'Café', message: 'Kumusta 😀\nsecond line' }), 'to@example.com')
  const [head, body] = mail.split('\r\n\r\n')
  assert.equal(decode(body), 'Name: Ana\nEmail: ana@example.com\nCompany: Café\n\nKumusta 😀\nsecond line\n')
  assert.match(head, /^Reply-To: <ana@example.com>, <contact@svnts.xyz>$/m)
})
