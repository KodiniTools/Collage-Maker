/**
 * Regressionstests zu den Befunden aus der Tool-Prüfung:
 * Layout-Überlauf, Bild-Import (Rückmeldung, Originalauflösung), Tastenkürzel,
 * PDF-Qualität, Vorlagen-Hintergrund, automatische Sicherung, Texte.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { i18n } from '@/i18n'
import { computeLayout } from '@/lib/layouts'
import { useCollageStore } from '@/stores/collage'
import { useToastStore } from '@/stores/toast'
import { contentSignature } from '@/composables/useAutoSave'
import { useKeyboardShortcuts } from '@/composables/useKeyboardShortcuts'
import {
  MAX_IMAGE_BYTES,
  keepOriginalResolution,
  selectImportableImages,
  useImageImport,
} from '@/composables/useImageImport'
import type { CollageText, LayoutType } from '@/types'
import { makeImg } from './helpers/makeImg'

const { compressImages, copyImagesInMemory, urlToCompressedDataUrl } = vi.hoisted(() => ({
  compressImages: vi.fn(async (files: File[]) => files),
  copyImagesInMemory: vi.fn(async (files: File[]) => files),
  urlToCompressedDataUrl: vi.fn(async (url: string) => `data:image/jpeg;base64,${url}`),
}))

vi.mock('@/utils/imageCompression', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/utils/imageCompression')>()),
  compressImages,
  copyImagesInMemory,
  urlToCompressedDataUrl,
}))

function file(name: string, type: string, size = 10): File {
  const f = new File(['x'], name, { type })
  Object.defineProperty(f, 'size', { value: size })
  return f
}

beforeEach(() => {
  setActivePinia(createPinia())
  localStorage.clear()
  keepOriginalResolution.value = false
  vi.clearAllMocks()
  URL.createObjectURL = vi.fn((f: Blob) => `blob:${(f as File).name}`)
  URL.revokeObjectURL = vi.fn()
})

describe('Layouts: Bilder bleiben innerhalb der Leinwand', () => {
  const W = 700
  const H = 740

  it.each<[LayoutType, number]>([
    ['grid-2x2', 7],
    ['grid-2x3', 9],
    ['grid-3x3', 14],
    ['masonry', 20],
  ])('%s mit %i Bildern läuft nicht über', (layout, count) => {
    const imgs = Array.from({ length: count }, (_, i) =>
      makeImg(`i${i}`, { width: 200, height: 150 })
    )
    computeLayout(layout, imgs, W, H)
    for (const img of imgs) {
      expect(img.x).toBeGreaterThanOrEqual(0)
      expect(img.y).toBeGreaterThanOrEqual(0)
      expect(img.x + img.width).toBeLessThanOrEqual(W + 0.001)
      expect(img.y + img.height).toBeLessThanOrEqual(H + 0.001)
    }
  })

  it('lässt ein voll besetztes Raster unverändert (3×3 mit 9 Bildern)', () => {
    const imgs = Array.from({ length: 9 }, (_, i) => makeImg(`i${i}`, { width: 100, height: 100 }))
    computeLayout('grid-3x3', imgs, 900, 900)
    // letzte Zelle: Spalte 3, Zeile 3, Zellgröße 300, Padding 5
    expect(imgs[8].x).toBeCloseTo(605)
    expect(imgs[8].y).toBeCloseTo(605)
    expect(imgs[8].width).toBeCloseTo(290)
  })
})

describe('Bild-Import', () => {
  it('überspringt Nicht-Bilder, zu große und nicht darstellbare Dateien', async () => {
    const result = await selectImportableImages(
      [
        file('a.jpg', 'image/jpeg'),
        file('b.pdf', 'application/pdf'),
        file('c.png', 'image/png', MAX_IMAGE_BYTES + 1),
        file('d.heic', 'image/heic'),
        file('e.tiff', 'image/tiff'),
        file('.DS_Store', ''),
      ],
      async (f) => f.type === 'image/tiff'
    )
    expect(result.accepted.map((f) => f.name)).toEqual(['a.jpg', 'e.tiff'])
    // .DS_Store ist eine Systemdatei und zählt nicht als übersprungen
    expect(result.skipped).toBe(3)
  })

  function mountImport() {
    let api: ReturnType<typeof useImageImport> | null = null
    const pinia = createPinia()
    setActivePinia(pinia)
    mount(
      defineComponent({
        setup() {
          api = useImageImport()
          return () => h('div')
        },
      }),
      { global: { plugins: [pinia, i18n] } }
    )
    const collage = useCollageStore()
    const addImages = vi.spyOn(collage, 'addImages').mockImplementation(() => {})
    return { api: api!, addImages, toast: useToastStore() }
  }

  it('meldet übersprungene Dateien und übernimmt die übrigen', async () => {
    const { api, addImages, toast } = mountImport()
    const count = await api.importFiles([file('a.jpg', 'image/jpeg'), file('b.txt', 'text/plain')])
    expect(count).toBe(1)
    expect(addImages).toHaveBeenCalledTimes(1)
    expect(compressImages).toHaveBeenCalledTimes(1)
    const errors = toast.toasts.filter((t) => t.type === 'error')
    expect(errors).toHaveLength(1)
    expect(errors[0].message).toContain('1')
  })

  it('meldet auch, wenn gar keine Datei übernommen wurde', async () => {
    const { api, addImages, toast } = mountImport()
    expect(await api.importFiles([file('b.txt', 'text/plain')])).toBe(0)
    expect(addImages).not.toHaveBeenCalled()
    expect(toast.toasts.filter((t) => t.type === 'error')).toHaveLength(1)
  })

  it('beachtet „Originalauflösung beibehalten“ für jede Quelle (auch Strg+V)', async () => {
    const { api } = mountImport()
    keepOriginalResolution.value = true
    await api.importFiles([file('a.png', 'image/png')], 'toast.pasteSuccess')
    expect(copyImagesInMemory).toHaveBeenCalledTimes(1)
    expect(compressImages).not.toHaveBeenCalled()
    expect(localStorage.getItem('collage:keepOriginalResolution')).toBe('1')
  })
})

describe('Tastenkürzel', () => {
  function key(init: KeyboardEventInit): KeyboardEvent {
    const e = new KeyboardEvent('keydown', { cancelable: true, ...init })
    Object.defineProperty(e, 'target', { value: document.body })
    return e
  }

  it('T fügt einen Text hinzu (Strg+T ist im Browser belegt)', () => {
    const collage = useCollageStore()
    const { handleKeyDown, getShortcutsByCategory, formatShortcut } = useKeyboardShortcuts()
    handleKeyDown(key({ key: 't' }))
    expect(collage.texts).toHaveLength(1)
    const shown = getShortcutsByCategory().editing.find(
      (s) => s.descriptionKey === 'shortcuts.addText'
    )
    expect(shown && formatShortcut(shown)).toBe('T')
  })

  it('Bild↑/Bild↓ ändern die Ebene nur bei ausgewähltem Bild', () => {
    const collage = useCollageStore()
    collage.images.push(makeImg('a', { zIndex: 0 }), makeImg('b', { zIndex: 1 }))
    const { handleKeyDown } = useKeyboardShortcuts()

    const idle = key({ key: 'PageUp' })
    handleKeyDown(idle)
    expect(idle.defaultPrevented).toBe(false) // Seite darf normal blättern

    collage.selectedImageIds = ['a']
    const active = key({ key: 'PageUp' })
    handleKeyDown(active)
    expect(active.defaultPrevented).toBe(true)
    const z = (id: string) => collage.images.find((i) => i.id === id)!.zIndex
    expect(z('a')).toBeGreaterThan(z('b'))
  })

  it('Übersicht enthält Rückgängig, Wiederherstellen, Einfügen und Hilfe', () => {
    const { getShortcutsByCategory } = useKeyboardShortcuts()
    const keys = getShortcutsByCategory().general.map((s) => s.descriptionKey)
    expect(keys).toEqual(
      expect.arrayContaining([
        'shortcuts.undo',
        'shortcuts.redo',
        'shortcuts.pasteFromClipboard',
        'shortcuts.showHelp',
      ])
    )
  })
})

describe('Texte', () => {
  afterEach(() => {
    i18n.global.locale.value = 'de'
  })

  it('neuer Text nutzt den Platzhalter der Oberflächensprache', () => {
    const collage = useCollageStore()
    i18n.global.locale.value = 'de'
    collage.addText()
    i18n.global.locale.value = 'en'
    collage.addText()
    collage.addText('Eigener')
    expect(collage.texts.map((t) => t.text)).toEqual(['Neuer Text', 'New text', 'Eigener'])
  })
})

describe('„Alles löschen“', () => {
  it('bietet „Rückgängig“ an und stellt die Collage wieder her', () => {
    const collage = useCollageStore()
    const toast = useToastStore()
    collage.images.push(makeImg('a'))
    collage.addText('Hallo')

    collage.clearCollage()
    expect(collage.images).toHaveLength(0)
    expect(collage.texts).toHaveLength(0)

    const undoToast = toast.toasts.find((t) => t.action)
    expect(undoToast).toBeDefined()
    undoToast!.action!.handler()
    expect(collage.images.map((i) => i.id)).toEqual(['a'])
    expect(collage.texts.map((t) => t.text)).toEqual(['Hallo'])
  })
})

describe('Vorlage speichern', () => {
  it('bettet das Hintergrundbild ein (blob:-Adresse überlebt kein Neuladen)', async () => {
    const collage = useCollageStore()
    collage.images.push(makeImg('a', { url: 'blob:gallery' }))

    collage.settings.backgroundImage.url = 'blob:gallery'
    const shared = await collage.saveAsTemplate('Mit Galerie-Hintergrund', '')
    expect(shared.collageState.settings.backgroundImage.url).toBe(
      'data:image/jpeg;base64,blob:gallery'
    )
    // Galerie-Bild und Hintergrund teilen sich eine Einbettung
    expect(urlToCompressedDataUrl).toHaveBeenCalledTimes(1)

    collage.settings.backgroundImage.url = 'blob:other'
    const own = await collage.saveAsTemplate('Eigener Hintergrund', '')
    expect(own.collageState.settings.backgroundImage.url).toBe('data:image/jpeg;base64,blob:other')
    // Die laufende Collage bleibt unverändert
    expect(collage.settings.backgroundImage.url).toBe('blob:other')
  })

  it('speichert ohne Hintergrundbild weiterhin null', async () => {
    const collage = useCollageStore()
    const tpl = await collage.saveAsTemplate('Leer', '')
    expect(tpl.collageState.settings.backgroundImage.url).toBeNull()
  })
})

describe('Automatische Sicherung', () => {
  const text = { id: 't', text: 'A', fontSize: 48 } as CollageText

  it('erkennt Änderungen an Filtern, Rahmen und Textinhalt', () => {
    const img = makeImg('a')
    const base = contentSignature([img], [text])
    expect(contentSignature([{ ...img, opacity: 0.5 }], [text])).not.toBe(base)
    expect(contentSignature([{ ...img, borderEnabled: true }], [text])).not.toBe(base)
    expect(contentSignature([img], [{ ...text, text: 'B' }])).not.toBe(base)
    expect(contentSignature([{ ...img }], [{ ...text }])).toBe(base)
  })
})
