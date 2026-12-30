// Posts a short alert to a Discord channel. The email holds the whole message
// and the visitor's address; the alert leaves the address out on purpose.

const PREVIEW = 300
const RED = 0xee5355

// Visitors type this text, so it must not become bold, a hidden link or a heading.
const plain = (s) => s.replace(/[\\`*_~|<>[\]()#-]/g, '\\$&')

export function alertBody(site, { name, company, topics, message }) {
  const letters = [...message]
  const preview = letters.length > PREVIEW ? `${letters.slice(0, PREVIEW).join('').trimEnd()}…` : message
  const fields = [
    ['Name', name],
    ['Company', company],
    ['Topics', topics],
  ]
  return {
    embeds: [
      {
        title: `New message: ${site}`,
        description: plain(preview),
        color: RED,
        fields: fields.filter(([, value]) => value).map(([label, value]) => ({ name: label, value: plain(value), inline: true })),
        footer: { text: 'The full message and the address are in the email.' },
      },
    ],
    allowed_mentions: { parse: [] }, // "@everyone" in a message pings nobody
  }
}

// Never throws: the email is already sent, so a lost alert is only logged.
export async function alert(webhook, site, values) {
  if (!webhook) return
  try {
    const res = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(alertBody(site, values)),
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) console.warn('Discord alert failed:', res.status)
  } catch (error) {
    console.warn('Discord alert failed:', error.name) // not the message: it can hold the webhook address
  }
}
