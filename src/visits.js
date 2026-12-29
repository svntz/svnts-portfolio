// Counts one visit per browser session, on whichever page it starts. Gives
// null when the counter is unavailable, so the site never shows a made-up number.
async function count() {
  try {
    const counted = sessionStorage.getItem('counted')
    const response = await fetch('/api/visits', { method: counted ? 'GET' : 'POST' })
    if (!response.ok) return null
    const { visits } = await response.json()
    if (!Number.isInteger(visits)) return null
    sessionStorage.setItem('counted', '1')
    return visits
  } catch {
    return null
  }
}

// Only the real site has the counter, not the dev server or GitHub Pages.
export const visits = import.meta.env.PROD && import.meta.env.BASE_URL === '/' ? count() : Promise.resolve(null)
