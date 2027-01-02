import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { aboutPage } from './about-page.js'

// The 3D scene loads after the page text (see the lazy import in App.jsx).
// Its libraries are split into separate files so the browser downloads them
// in parallel, and keeps them cached when only our own code changes.
const VENDOR_GROUPS = [
  ['three', /node_modules[\\/]three[\\/]/],
  ['r3f', /node_modules[\\/](@react-three[\\/]fiber|its-fine|zustand|suspend-react|react-use-measure|use-sync-external-store)[\\/]/],
  ['postfx', /node_modules[\\/](postprocessing|n8ao|@react-three[\\/]postprocessing|maath)[\\/]/],
  ['drei', /node_modules[\\/](@react-three[\\/]drei|@babel[\\/]runtime|three-stdlib|troika-|meshline|camera-controls)[\\/]/],
]

// Puts the stylesheet (6 kB) inside the page, so the headline can show without
// waiting for a second request. Preloading the font or the 3D files was slower:
// they compete with the text on a slow connection.
const inlineCss = {
  name: 'inline-css',
  enforce: 'post',
  transformIndexHtml: {
    order: 'post',
    handler: (html, { bundle }) =>
      html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (link, href) => {
        const file = bundle?.[href.slice(1)]
        if (!file) return link
        return `<style>${file.source.replaceAll('url(./', 'url(/assets/')}</style>`
      }),
  },
}

// Writes the plain About page next to index.html.
const plainAbout = {
  name: 'plain-about',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'about.html', source: aboutPage() })
  },
}

export default defineConfig({
  plugins: [react(), inlineCss, plainAbout],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          // Only the matched packages go in each group. Without this, their
          // dependencies (React itself) get pulled in too, and the page would
          // then need the 3D files before it could show anything.
          includeDependenciesRecursively: false,
          // earlier groups win when a module could match more than one
          groups: VENDOR_GROUPS.map(([name, test], i) => ({ name, test, priority: VENDOR_GROUPS.length - i })),
        },
      },
    },
    // three.js on its own is ~770 kB before compression (~200 kB gzipped);
    // it can't be split further, and only loads after the page is up.
    chunkSizeWarningLimit: 800,
  },
})
