// Checks a contact form and turns it into an email. No Cloudflare imports here,
// so `npm test` can run it and the contact form of the site can share the limits.

// The longest text each field may have, and the shape of an address.
export const LIMITS = { name: 100, email: 200, company: 150, topics: 200, message: 5000 }
export const MIN_MESSAGE = 10
export const EMAIL = /^[^\s@<>,;:"()]+@[^\s@<>,;:"()]+\.[^\s@<>,;:"()]+$/

export const FROM = 'contact@svnts.xyz' // also the shared inbox, see email() in index.js

const oneLine = (s) => s.replace(/\s+/g, ' ').trim()
const size = (s) => new TextEncoder().encode(s).length

function base64(text) {
  let bytes = ''
  for (const b of new TextEncoder().encode(text)) bytes += String.fromCharCode(b)
  return btoa(bytes)
}

// Cuts between letters, never inside one.
function fit(text, bytes) {
  let out = ''
  for (const letter of text) {
    if (size(out + letter) > bytes) break
    out += letter
  }
  return out
}

// Returns the cleaned fields, or null when something is missing or too long.
export function clean(data) {
  const out = {}
  for (const [key, max] of Object.entries(LIMITS)) {
    const value = data[key] ?? ''
    if (typeof value !== 'string' || value.length > max) return null
    out[key] = key === 'message' ? value.trim() : oneLine(value)
  }
  // `website` is a field people don't see: only a bot fills it in
  return out.name && EMAIL.test(out.email) && out.message.length >= MIN_MESSAGE && !data.website ? out : null
}

// Everything a visitor typed is either base64 or checked by clean(), so it
// can't add headers of its own.
export function compose({ name: site, shared }, v, to) {
  const details = [
    `Name: ${v.name}`,
    `Email: ${v.email}`,
    v.company && `Company: ${v.company}`,
    v.topics && `Topics: ${v.topics}`,
  ]
  const text = `${details.filter(Boolean).join('\n')}\n\n${v.message}\n`
  // one encoded word in a mail header holds 75 characters, which is 45 bytes of text
  const subject = fit(`${site}: ${v.name}`, 45)
  return [
    `From: ${site} contact form <${FROM}>`,
    `To: <${to}>`,
    `Reply-To: <${v.email}>${shared ? `, <${FROM}>` : ''}`,
    `Subject: =?utf-8?B?${base64(subject)}?=`,
    `Message-ID: <${crypto.randomUUID()}@svnts.xyz>`,
    `Date: ${new Date().toUTCString().replace('GMT', '+0000')}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    '',
    base64(text).replace(/.{76}/g, '$&\r\n'),
  ].join('\r\n')
}
