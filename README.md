# SVNTS studio site

A 3D floor plan of the studio: four rooms for the team, one for planning and one for our services. Built with React, Vite and
three.js (through react-three-fiber).

## Run it

```sh
npm install
npm run dev      # local site with live reload
npm run verify   # lint, tests and build, the same checks as CI
```

A push to `main` publishes https://svnts.xyz through Cloudflare Pages.

## Games

`/about` is a plain page that the build writes from `src/data` (`about-page.js`), for search engines and for browsers
without 3D. New public pages go in `public/sitemap.xml`.

`public/games.html` and `public/games/` are plain pages without JavaScript. The store and the installed games
link to them, so never change their addresses. `public/games/privacy.html` is a copy: change
`doc/legal/privacy-policy.html` in the `svnts-games` repo first, then copy it here.

## Contact form

The form posts to a small Cloudflare Worker, `workers/contact`, which checks for spam with Turnstile,
emails the message to the whole team and stores nothing. Mail sent to contact@svnts.xyz reaches the
same people. A short alert, without the visitor's address, can also go to a Discord channel.
The addresses and webhooks are secrets on the Worker, and its files explain how to change them.
A push does not publish the Worker: run `npm run deploy:contact` after a change there.
The public settings are in `.env.production`; `npm run dev` has none, so test messages never reach
the team.

## Where things are

- `src/data/rooms.js`: the rooms, people, skills, tools and links
- `src/data/work.js`: the products on the About page
- `src/components/`: the normal page parts (cards, contact form, About)
- `src/scene/`: the 3D building
- `workers/contact/`: sends the contact form as email

## Keeping the 3D scene fast

- **Pacer** decides when to draw. The scene rests when nothing moves, or 30 seconds after the visitor's last
  move, so a new animation must wake it. On About, **LogoMark** does the same for the logo.
- **Guard** catches a 3D part that fails, and the page then shows the rooms as a list.
- **StaticBatch** merges everything that stays still. Put moving things in a group with `userData={MOVES}`.
- **surface()** in `materials.js` shares plain materials. Use it instead of a new `<meshStandardMaterial>`.
- **Lamps** is one small set of real lights, lent to whichever rooms are lit.
- **Canvas** lists the three.js classes the JSX uses. Add a class there before using its tag.

## Visit numbers

The script at the end of `index.html` is Cloudflare Web Analytics: page views and speed, no cookies. See the
numbers in the Cloudflare dashboard under Web Analytics, site `svnts.xyz`. Visitors do not see them.

The number on the Services room's TV and at the end of the About page is separate: `functions/api/visits.js` keeps one total in a
Cloudflare D1 database (`db/schema.sql`, bound to the Pages project as `DB`) and nothing about the visitor.
