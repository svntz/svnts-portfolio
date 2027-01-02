// The plain page /about: the team, services and work as text, for search engines and for
// browsers without JavaScript or 3D. The build writes it from the same data as the 3D site.
import { HEADLINE, PROCESS, WHAT, WHO, WHY } from './src/data/about.js'
import { ROOMS } from './src/data/rooms.js'
import { WORK, WORK_NOTE } from './src/data/work.js'

const safe = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
const each = (list, html) => list.map(html).join('\n      ')
const link = (url, text) => `<a href="${safe(url)}">${safe(text)}</a>`

const people = ROOMS.filter((r) => r.name)
const { services } = ROOMS.find((r) => r.services)

export const aboutPage = () => `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#0f1218" />
    <title>About the team - SVNTS</title>
    <meta name="description" content="${safe(WHO)}" />
    <link rel="canonical" href="https://svnts.xyz/about" />
    <link rel="icon" type="image/svg+xml" href="/brand/logo-dark.svg" />
    <link rel="stylesheet" href="/games/games.css" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="About the team - SVNTS" />
    <meta property="og:description" content="${safe(WHO)}" />
    <meta property="og:url" content="https://svnts.xyz/about" />
    <meta property="og:image" content="https://svnts.xyz/og-image.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
  </head>
  <body class="text">
    <header>
      <a href="/"><img src="/brand/logo-dark.svg" alt="SVNTS home" width="114" height="30" /></a>
    </header>
    <main>
      <h1>${safe(HEADLINE)}</h1>
      <p>${safe(WHO)}</p>
      <p>${safe(WHAT)}</p>

      <h2>The team</h2>
      ${each(people, (p) => `<h3>${safe(p.name)}</h3>
      <p class="muted">${safe(p.role)}</p>
      <p>${safe(p.blurb)} Skills: ${safe(p.skills.join(', '))}. Works with ${safe(p.tools.join(', '))}. ${link(p.portfolio, `Portfolio of ${p.name}`)}</p>`)}

      <h2>What we do</h2>
      <ul>
      ${each(services, (s) => `<li><strong>${safe(s.name)}.</strong> ${safe(s.text)}</li>`)}
      </ul>

      <h2>Why clients choose SVNTS</h2>
      <ul>
      ${each(WHY, (w) => `<li>${safe(w)}</li>`)}
      </ul>

      <h2>What our people have worked on</h2>
      <p class="muted">${safe(WORK_NOTE)}</p>
      ${each(WORK, (w) => `<h3>${safe(w.title)}</h3>
      <p>${safe(w.text)} ${w.credits.map((c) => `${safe(c.part)}: ${link(c.url, c.name)}`).join('; ')}</p>`)}

      <h2>How a project runs</h2>
      <ol>
      ${each(PROCESS, (p) => `<li><strong>${safe(p.title)}.</strong> ${safe(p.text)}</li>`)}
      </ol>
    </main>
    <footer>${link('/', 'Studio floor plan')} · ${link('/games', 'Games')} · ${link('mailto:contact@svnts.xyz', 'contact@svnts.xyz')}</footer>
  </body>
</html>
`
