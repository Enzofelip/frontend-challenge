/**
 * Generates the placeholder artwork used by the mock catalog until the
 * Figma assets are exported (see ARCHITECTURE.md → asset substitutions).
 * Deterministic: re-running produces byte-identical files.
 *
 *   node scripts/generate-placeholder-art.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images')
const pad = (value) => String(value).padStart(2, '0')

const PALETTES = [
  ['#a259ff', '#377df7'],
  ['#ff6250', '#ffb84d'],
  ['#00ac4f', '#0fd9b2'],
  ['#e83e8c', '#a259ff'],
  ['#377df7', '#0fd9b2'],
  ['#ffb84d', '#e83e8c'],
  ['#7a4fff', '#ff6250'],
  ['#0fd9b2', '#a259ff'],
]

function artwork(index) {
  const [from, to] = PALETTES[index % PALETTES.length]
  const shapes = []
  for (let i = 0; i < 6; i++) {
    const cx = (index * 97 + i * 131) % 800
    const cy = (index * 53 + i * 211) % 800
    const r = 60 + ((index * 31 + i * 47) % 160)
    shapes.push(
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" fill-opacity="${(0.06 + (i % 3) * 0.05).toFixed(2)}"/>`,
    )
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>
<rect width="800" height="800" fill="url(#g)"/>
${shapes.join('\n')}
</svg>
`
}

function avatar(index) {
  const [from, to] = PALETTES[(index + 3) % PALETTES.length]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>
<rect width="120" height="120" fill="url(#g)"/>
<circle cx="60" cy="48" r="22" fill="#fff" fill-opacity="0.85"/>
<path d="M20 112c6-26 22-38 40-38s34 12 40 38z" fill="#fff" fill-opacity="0.85"/>
</svg>
`
}

function write(path, content) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
}

for (let i = 1; i <= 16; i++) write(join(root, 'nfts', `nft-${pad(i)}.svg`), artwork(i))
for (let i = 1; i <= 12; i++) write(join(root, 'creators', `creator-${pad(i)}.svg`), avatar(i))

write(
  join(root, '..', 'favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#a259ff"/><path d="M8 13h16l-2-5H10zm1 2v9h14v-9" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>\n`,
)

console.log('placeholder art written to public/images')
