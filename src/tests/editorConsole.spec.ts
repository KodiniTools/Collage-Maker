// @vitest-environment node
/**
 * Editor im Konsolen-Look (Vorbild Bildkonverter, kodini-console-stage5.css):
 * Geltungsbereich, Einbindung und Kontraste nach WCAG 2.1 AA.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrastRatio } from '@/design-system/__tests__/tokenTestUtils'

const read = (rel: string) => readFileSync(resolve(__dirname, '..', rel), 'utf8')
const css = read('design-system/editor-console.css')
const SCOPE = '#app :is(.collage-editor, #modal-portal)'

/** Variablen eines Blocks, dessen Selektor exakt `selector` ist. */
function vars(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`)
  expect(start, `Block ${selector} fehlt`).toBeGreaterThanOrEqual(0)
  const body = css.slice(start, css.indexOf('\n}', start))
  return Object.fromEntries(
    [...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].replace(/\s+/g, ' ')])
  )
}
const hexes = (value: string) => value.match(/#[0-9a-f]{6}/gi) ?? []

const dark = vars(SCOPE)
const light = vars(`:root[data-theme='light'] ${SCOPE}`)

describe('Konsolen-Look: Geltungsbereich und Einbindung', () => {
  it('jede Regel ist auf den Editor bzw. seine Dialoge begrenzt', () => {
    const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '')
    const selectors = [...withoutComments.matchAll(/(^|})\s*([^{}@]+?)\s*\{/g)]
      .map((m) => m[2].trim())
      .filter((s) => !/^(from|to|\d+%)$/.test(s))
    expect(selectors.length).toBeGreaterThan(20)
    for (const group of selectors) {
      for (const sel of group.split(/,(?![^(]*\))/)) {
        expect(sel.replace(/\s+/g, ' ').trim(), sel).toMatch(
          /^(:root(\[data-theme='light'\]|:not\(\[data-theme='light'\]\)) )?#app (:is\(\.collage-editor, #modal-portal\)|#modal-portal)( |$)/
        )
      }
    }
  })

  it('wird nur vom Editor geladen und umschliesst dort die Arbeitsfläche', () => {
    const page = read('pages/EditorPage.vue')
    expect(page).toContain("import '@/design-system/editor-console.css'")
    expect(page).toMatch(/class="collage-console /)
    for (const other of ['pages/LandingPage.vue', 'pages/FaqPage.vue', 'pages/BlogPage.vue']) {
      expect(read(other)).not.toContain('editor-console.css')
    }
  })

  it('Schalter bleiben flach (keine Konsolen-Regel für .ui-switch)', () => {
    expect(css).not.toContain('ui-switch')
  })

  it('setzt kein Schriftgewicht (Editor bleibt durchgehend bei 400)', () => {
    expect(css).not.toMatch(/font-weight/)
  })
})

describe('Konsolen-Look: Kontraste (WCAG 2.1 AA)', () => {
  it('dunkel: dunkle Schrift auf jedem Stopp des Goldknopfs >= 4,5:1', () => {
    const stops = hexes(dark['--eq-knob-face'])
    expect(stops).toHaveLength(4)
    for (const stop of stops)
      expect(contrastRatio(dark['--eq-on-knob'], stop)).toBeGreaterThanOrEqual(4.5)
  })

  it('hell: weisse Schrift auf dem Goldknopf trägt eine dunkle Kontur (>= 4,5:1 zu Weiss)', () => {
    expect(light['--eq-on-knob']).toBe('#ffffff')
    for (const c of hexes(dark['--eq-knob-contour'])) {
      expect(contrastRatio('#ffffff', c)).toBeGreaterThanOrEqual(4.5)
    }
    expect(css).toMatch(/text-shadow: var\(--eq-knob-contour\)/)
    expect(css).toMatch(/filter: var\(--eq-knob-icon-contour\)/)
  })

  it.each([
    ['dunkel', dark],
    ['hell', light],
  ] as const)('%s: Texte >= 4,5:1, Fokus und Bedienelemente >= 3:1', (_, v) => {
    const lcd = v['--eq-lcd-bg']
    const btnStops = hexes(v['--eq-console-btn'])
    const screenStops = hexes(v['--eq-screen-bg'])
    const plateStops = hexes(v['--eq-metal-plate'].split('linear-gradient(').pop() ?? '')
    expect(plateStops.length).toBeGreaterThan(3)

    expect(contrastRatio(v['--eq-console-text'], lcd)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(v['--eq-console-muted'], lcd)).toBeGreaterThanOrEqual(4.5)
    for (const s of btnStops) {
      expect(contrastRatio(v['--eq-console-text'], s)).toBeGreaterThanOrEqual(4.5)
    }
    for (const s of plateStops) {
      expect(contrastRatio(v['--eq-plate-text'], s)).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(v['--eq-plate-focus'], s)).toBeGreaterThanOrEqual(3)
    }
    for (const s of [lcd, ...screenStops]) {
      expect(contrastRatio(v['--eq-focus'], s)).toBeGreaterThanOrEqual(3)
      expect(contrastRatio(v['--eq-console-btn-border'], s)).toBeGreaterThanOrEqual(3)
    }
    for (const s of screenStops) {
      expect(contrastRatio(v['--eq-console-btn-hover-border'], s)).toBeGreaterThanOrEqual(3)
    }
    expect(contrastRatio(v['--eq-rail-dark'], lcd)).toBeGreaterThanOrEqual(3)
    expect(contrastRatio(v['--eq-rail-blue'], lcd)).toBeGreaterThanOrEqual(3)
    expect(contrastRatio(v['--eq-danger'], lcd)).toBeGreaterThanOrEqual(4.5)
  })

  it('dunkel: Goldtext (Wert, gewählter Reiter) auf Konsolen-Buttons >= 4,5:1', () => {
    for (const s of hexes(dark['--eq-console-btn'])) {
      expect(contrastRatio(dark['--eq-console-gold'], s)).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('hell: gewählter Reiter #5c3d0b auf --eq-active-bg >= 4,5:1', () => {
    expect(css).toContain('color: #5c3d0b;')
    expect(contrastRatio('#5c3d0b', light['--eq-active-bg'])).toBeGreaterThanOrEqual(4.5)
  })
})
