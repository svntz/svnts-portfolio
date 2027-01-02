// Cloudflare Pages Function: GET reads the visit count, POST adds one.
// Stores a single number in D1 and nothing about the visitor.

const READ = "SELECT value FROM counters WHERE name = 'visits'"
// One atomic statement, so visits that arrive together are all counted.
const ADD = `INSERT INTO counters (name, value) VALUES ('visits', 1)
  ON CONFLICT (name) DO UPDATE SET value = value + 1 RETURNING value`

const reply = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

async function run({ env }, sql) {
  if (!env.DB) return reply({ error: 'Counter is not configured' }, 503)
  try {
    return reply({ visits: (await env.DB.prepare(sql).first('value')) ?? 0 })
  } catch (error) {
    console.error('visits', error)
    return reply({ error: 'Counter is unavailable' }, 503)
  }
}

export const onRequestGet = (context) => run(context, READ)

export const onRequestPost = (context) =>
  // Stops other websites from adding visits. A script can still fake this header: it is only a friendly number.
  context.request.headers.get('Sec-Fetch-Site') === 'same-origin'
    ? run(context, ADD)
    : reply({ error: 'Forbidden' }, 403)
