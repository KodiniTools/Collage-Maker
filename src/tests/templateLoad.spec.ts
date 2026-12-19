import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useCollageStore } from '@/stores/collage'
import { makeImg } from './helpers/makeImg'
import { i18n } from '@/i18n'

// Preset-Vorlage ohne eigenen Inhalt (entspricht den vordefinierten Vorlagen)
function presetTemplate(overrides: Record<string, unknown> = {}) {
  return {
    id: 'preset-1',
    name: 'Instagram Post',
    category: 'predefined' as const,
    createdAt: 0,
    thumbnail: '',
    collageState: {
      settings: {
        width: 1080,
        height: 1080,
        backgroundColor: '#ffffff',
        layout: 'freestyle',
        gridEnabled: false,
        gridSize: 20,
        ...overrides,
      },
      images: [],
      texts: [],
    },
  }
}

describe('loadFromTemplate – Arbeit ohne Verlust', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('behält hochgeladene Bilder beim Anwenden eines Presets', () => {
    const collage = useCollageStore()
    collage.images.push(makeImg('a'))
    collage.images.push(makeImg('b'))

    collage.loadFromTemplate(presetTemplate())

    expect(collage.images.map((i) => i.id)).toEqual(['a', 'b'])
  })

  it('übernimmt die Preset-Einstellungen (z. B. Canvas-Größe)', () => {
    const collage = useCollageStore()
    collage.images.push(makeImg('a'))

    collage.loadFromTemplate(presetTemplate())

    expect(collage.settings.width).toBe(1080)
    expect(collage.settings.height).toBe(1080)
  })

  it('wendet ein Grid-Layout auf die vorhandenen Bilder an', () => {
    const collage = useCollageStore()
    collage.images.push(makeImg('a', { x: 0, y: 0 }))
    collage.images.push(makeImg('b', { x: 0, y: 0 }))

    collage.loadFromTemplate(presetTemplate({ layout: 'grid-2x2' }))

    expect(collage.settings.layout).toBe('grid-2x2')
    // Grid-Layout positioniert die zwei Bilder unterschiedlich
    const [a, b] = collage.images
    expect(a.x !== b.x || a.y !== b.y).toBe(true)
  })

  it('ist rückgängig-fähig: Undo stellt die vorherige Arbeit wieder her', () => {
    const collage = useCollageStore()
    collage.images.push(makeImg('a'))
    collage.settings.width = 700

    collage.loadFromTemplate(presetTemplate())
    expect(collage.settings.width).toBe(1080)

    collage.undo()
    expect(collage.settings.width).toBe(700)
    expect(collage.images.map((i) => i.id)).toEqual(['a'])
  })

  it('ersetzt den Inhalt bei einer Vorlage mit eigenen Bildern/Texten', () => {
    const collage = useCollageStore()
    collage.images.push(makeImg('current'))

    const contentTemplate = {
      id: 'content-1',
      name: 'Gespeicherte Collage',
      category: 'user' as const,
      createdAt: 0,
      thumbnail: '',
      collageState: {
        settings: {
          width: 800,
          height: 600,
          backgroundColor: '#ffffff',
          layout: 'freestyle',
          gridEnabled: false,
          gridSize: 20,
        },
        images: [{ ...makeImg('from-template'), file: undefined }],
        texts: [],
      },
    }

    collage.loadFromTemplate(contentTemplate)

    expect(collage.images.map((i) => i.id)).toEqual(['from-template'])
  })

  it('stellt die Bild-URL aus einer eingebetteten dataUrl wieder her', () => {
    const collage = useCollageStore()
    const dataUrl = 'data:image/jpeg;base64,AAAA'

    const contentTemplate = {
      id: 'content-2',
      name: 'Eingebettete Collage',
      category: 'user' as const,
      createdAt: 0,
      thumbnail: '',
      collageState: {
        settings: {
          width: 800,
          height: 600,
          backgroundColor: '#ffffff',
          layout: 'freestyle',
          gridEnabled: false,
          gridSize: 20,
        },
        // So wird eine gespeicherte Vorlage abgelegt: ohne file/url, mit dataUrl.
        images: [{ ...makeImg('embedded'), file: undefined, url: undefined, dataUrl }],
        texts: [],
      },
    }

    collage.loadFromTemplate(contentTemplate)

    expect(collage.images).toHaveLength(1)
    expect(collage.images[0].url).toBe(dataUrl)
  })
})

describe('loadFromTemplate – Platzhaltertexte vordefinierter Vorlagen', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })
  afterEach(() => {
    i18n.global.locale.value = 'de'
  })

  function voucherPreset() {
    const base = presetTemplate({ width: 2480, height: 1169 })
    return {
      ...base,
      collageState: {
        ...base.collageState,
        placeholderTexts: [
          {
            textKey: 'templates.placeholderTexts.voucher.title',
            x: 1860,
            y: 380,
            fontSize: 200,
            fontFamily: 'Zodiak Bold',
            color: '#14234b',
          },
        ],
      },
    }
  }

  it('fügt übersetzte Texte hinzu und behält Bilder und Texte', () => {
    const collage = useCollageStore()
    collage.images.push(makeImg('a', { zIndex: 5 }))
    collage.addText('Eigener')

    collage.loadFromTemplate(voucherPreset())

    expect(collage.images.map((i) => i.id)).toEqual(['a'])
    expect(collage.texts.map((t) => t.text)).toEqual(['Eigener', 'Gutschein'])
    const added = collage.texts[1]
    expect(added).toMatchObject({ x: 1860, y: 380, fontSize: 200, fontFamily: 'Zodiak Bold' })
    expect(added.zIndex).toBeGreaterThan(5)
  })

  it('nutzt die Sprache der Oberfläche', () => {
    const collage = useCollageStore()
    i18n.global.locale.value = 'en'
    collage.loadFromTemplate(voucherPreset())
    expect(collage.texts.map((t) => t.text)).toEqual(['Voucher'])
  })

  it('lässt sich mit Undo vollständig zurücknehmen', () => {
    const collage = useCollageStore()
    collage.loadFromTemplate(voucherPreset())
    expect(collage.texts).toHaveLength(1)
    collage.undo()
    expect(collage.texts).toHaveLength(0)
  })
})
