import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import de from '@/i18n/de'
import en from '@/i18n/en'

interface PredefinedTemplate {
  id: string
  nameKey: string
  descriptionKey: string
  category: string
  collageState: {
    settings: { width: number; height: number }
    images: unknown[]
    texts: unknown[]
    placeholderTexts?: { textKey: string; x: number; y: number; fontSize: number }[]
  }
}

const { templates } = JSON.parse(
  readFileSync(resolve(__dirname, '../../public/templates/default-templates.json'), 'utf8')
) as { templates: PredefinedTemplate[] }

/** Löst einen Punkt-Pfad wie `templates.predefinedTemplates.x.name` in den Texten auf. */
function lookup(messages: unknown, key: string): unknown {
  return key
    .split('.')
    .reduce<unknown>(
      (node, part) => (node as Record<string, unknown> | undefined)?.[part],
      messages
    )
}

describe('vorgefertigte Vorlagen (default-templates.json)', () => {
  it('haben eindeutige IDs', () => {
    const ids = templates.map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('haben Namen und Beschreibung auf Deutsch und Englisch', () => {
    for (const t of templates) {
      for (const messages of [de, en]) {
        expect(typeof lookup(messages, t.nameKey), t.nameKey).toBe('string')
        expect(typeof lookup(messages, t.descriptionKey), t.descriptionKey).toBe('string')
      }
    }
  })

  it('bleiben reine Leinwand-Presets innerhalb der erlaubten Canvas-Größe', () => {
    for (const t of templates) {
      expect(t.category).toBe('predefined')
      // Ohne Bilder/Texte behält loadFromTemplate den Inhalt der Nutzer.
      expect(t.collageState.images).toEqual([])
      expect(t.collageState.texts).toEqual([])
      const { width, height } = t.collageState.settings
      for (const v of [width, height]) {
        expect(v).toBeGreaterThanOrEqual(10)
        expect(v).toBeLessThanOrEqual(8000)
      }
    }
  })

  it('enthält die Social-Media- und Druckformate', () => {
    const sizes = Object.fromEntries(
      templates.map((t) => [
        t.id,
        `${t.collageState.settings.width}x${t.collageState.settings.height}`,
      ])
    )
    expect(sizes).toMatchObject({
      'template-instagram-portrait': '1080x1350',
      'template-instagram-portrait-3x4': '1080x1440',
      'template-facebook-cover': '851x315',
      'template-facebook-post': '1200x630',
      'template-linkedin-banner': '1584x396',
      'template-x-post': '1600x900',
      'template-x-header': '1500x500',
      'template-pinterest-pin': '1000x1500',
      'template-youtube-banner': '2560x1440',
      'template-voucher': '2480x1169',
      'template-invitation': '1240x1748',
    })
  })

  it('Platzhaltertexte haben DE/EN-Texte und liegen auf der Leinwand', () => {
    const withPlaceholders = templates.filter((t) => t.collageState.placeholderTexts?.length)
    expect(withPlaceholders.map((t) => t.id).sort()).toEqual([
      'template-invitation',
      'template-voucher',
    ])
    for (const t of withPlaceholders) {
      const { width, height } = t.collageState.settings
      for (const p of t.collageState.placeholderTexts ?? []) {
        for (const messages of [de, en]) {
          expect(typeof lookup(messages, p.textKey), p.textKey).toBe('string')
        }
        expect(p.x).toBeGreaterThan(0)
        expect(p.x).toBeLessThan(width)
        expect(p.y - p.fontSize / 2).toBeGreaterThan(0)
        expect(p.y + p.fontSize / 2).toBeLessThan(height)
      }
    }
  })
})
