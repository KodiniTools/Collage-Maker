// @vitest-environment node
/**
 * Gefüllte Gold-Buttons: Hellgold auf allen Seiten (design-system/gold-buttons.css),
 * Werte wie Kodinitools-Home PR #568. Hell: weisse Schrift mit 1-px-Kontur #2a1a04 und
 * Rahmen #7a5218; dunkel: Schrift #2a1a04. Kontraste nach WCAG 2.2 (1.4.3, 1.4.11).
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrastRatio } from '@/design-system/__tests__/tokenTestUtils'

const read = (rel: string) => readFileSync(resolve(__dirname, '..', rel), 'utf8')
const css = read('design-system/gold-buttons.css')

function block(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`)
  expect(start, `Block ${selector} fehlt`).toBeGreaterThanOrEqual(0)
  const body = css.slice(start, css.indexOf('\n}', start))
  return Object.fromEntries(
    [...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].replace(/\s+/g, ' ')])
  )
}
const light = block(':root')
const dark = { ...light, ...block(":root[data-theme='dark']") }
const stops = (t: Record<string, string>, kind: '' | 'hover-' | 'active-') =>
  [1, 2, 3].map((i) => t[`--btn-gold-${kind}${i}`])

const INK = '#2a1a04'
// Seitenflächen: tokens-v2 (--ds-surface-0/1) hell bzw. dunkel
const LIGHT_PAGES = ['#ffffff', '#f6f5f1', '#fafafa']
const DARK_PAGES = ['#0a1324', '#111d33']

describe('Hellgold-Buttons: Werte wie Kodinitools-Home #568', () => {
  it('Goldstufen hell und dunkel', () => {
    expect(stops(light, '')).toEqual(['#f7e8c9', '#ecd6ae', '#dcba85'])
    expect(stops(light, 'hover-')).toEqual(['#efdcb6', '#e0c290', '#d2a96b'])
    expect(stops(dark, '')).toEqual(['#f1deba', '#e3c798', '#d3ab6f'])
    expect(stops(dark, 'hover-')).toEqual(['#e6cca0', '#d8b37a', '#cc9e5c'])
  })

  it('Verläufe sind in beiden Blöcken deklariert (var() löst im Theme auf)', () => {
    for (const t of [block(':root'), block(":root[data-theme='dark']")]) {
      for (const k of ['--btn-gold-bg', '--btn-gold-bg-hover', '--btn-gold-bg-active'])
        expect(t[k]).toMatch(/^linear-gradient\( ?180deg/)
    }
  })

  it('hell: weisse Schrift, 1-px-Kontur #2a1a04 in 8 Richtungen, Rahmen #7a5218', () => {
    expect(light['--btn-gold-text']).toBe('#ffffff')
    expect(light['--btn-gold-ink']).toBe(INK)
    expect(light['--btn-gold-contour'].match(/var\(--btn-gold-ink\)/g)).toHaveLength(8)
    expect(light['--btn-gold-border']).toBe('#7a5218')
  })

  it('dunkel: Schrift #2a1a04 ohne Kontur', () => {
    expect(dark['--btn-gold-text']).toBe(INK)
    expect(dark['--btn-gold-contour']).toBe('none')
  })
})

describe('Hellgold-Buttons: Kontraste', () => {
  it('dunkel: Schrift auf allen Stufen (Ruhe, Hover, Gedrückt) >= 6,8:1', () => {
    for (const kind of ['', 'hover-', 'active-'] as const)
      for (const s of stops(dark, kind)) expect(contrastRatio(INK, s)).toBeGreaterThanOrEqual(6.8)
  })

  it('hell: Kontur gegen Gold >= 6,8:1, Weiss gegen Kontur >= 16,8:1', () => {
    for (const kind of ['', 'hover-', 'active-'] as const)
      for (const s of stops(light, kind)) expect(contrastRatio(INK, s)).toBeGreaterThanOrEqual(6.8)
    expect(contrastRatio('#ffffff', INK)).toBeGreaterThanOrEqual(16.8)
  })

  it('Rahmen und Fokusring heben sich von der Seite ab (>= 3:1)', () => {
    for (const p of LIGHT_PAGES) {
      expect(contrastRatio(light['--btn-gold-border'], p)).toBeGreaterThanOrEqual(6.3)
      expect(contrastRatio(light['--btn-gold-focus'], p)).toBeGreaterThanOrEqual(3)
    }
    for (const p of DARK_PAGES) {
      expect(contrastRatio(dark['--btn-gold-3'], p)).toBeGreaterThanOrEqual(3)
      expect(contrastRatio(dark['--btn-gold-focus'], p)).toBeGreaterThanOrEqual(3)
    }
  })

  it('deaktiviert: Schrift auf Fläche >= 4,5:1 (freiwillig)', () => {
    expect(
      contrastRatio(light['--btn-gold-disabled-text'], light['--btn-gold-disabled-bg'])
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contrastRatio(dark['--btn-gold-disabled-text'], dark['--btn-gold-disabled-bg'])
    ).toBeGreaterThanOrEqual(4.5)
  })
})

describe('Hellgold-Buttons: Einbindung', () => {
  it('wird global über style.css geladen', () => {
    expect(read('style.css')).toContain("@import './design-system/gold-buttons.css';")
  })

  it('Fokus, Gedrückt, Deaktiviert, Kontrastmodus und Touch-Ziel 44 px sind definiert', () => {
    expect(css).toMatch(/:focus-visible \{\s*outline: 3px solid var\(--btn-gold-focus\);/)
    expect(css).toContain('background-image: var(--btn-gold-bg-active);')
    expect(css).toContain('border-style: dashed;')
    expect(css).toContain('@media (forced-colors: active)')
    expect(css).toContain('min-height: 44px;')
  })

  it('Komponenten und Seiten setzen keine eigene Gold-Fläche mehr', () => {
    for (const file of [
      'components/ui/UiButton.vue',
      'components/ui/UiIconButton.vue',
      'components/collage-header.css',
      'pages/landing.css',
      'pages/editor-controls.css',
      'design-system/editor-console.css',
    ]) {
      const src = read(file)
      expect(src, file).not.toMatch(/collage-action-grad|eq-knob-face/)
      // keine Fläche (background) in einer primary-Regel ausserhalb von gold-buttons.css
      for (const rule of src.matchAll(/[^{}]*button--primary[^{]*\{([^}]*)\}/g))
        expect(rule[1], file).not.toMatch(/background/)
    }
  })

  it('aktive Sprache der SSI-Navigation nutzt die Hellgold-Tokens', () => {
    expect(css).toMatch(
      /\.global-nav-lang-btn\.active:not\(#kt-lang-active\) \{[^}]*background-image: var\(--btn-gold-bg\) !important;/
    )
  })

  it('Schalter bleiben einfarbig', () => {
    expect(read('pages/editor-controls.css')).toMatch(
      /\.ui-switch__track--on \{\s*background: var\(--collage-action\);/
    )
  })
})
