import { watch, ref } from 'vue'
import { useCollageStore } from '@/stores/collage'
import type { CollageImage, CollageText, CollageSettings } from '@/types'
import {
  AUTOSAVE_DEBOUNCE_MS,
  AUTOSAVE_MAX_IMAGE_PX,
  AUTOSAVE_JPEG_QUALITY,
} from '@/config/constants'
import { fitWithin } from '@/utils/imageCompression'
import { DEFAULT_IMAGE_GAP } from '@/lib/layouts'

const STORAGE_KEY = 'collage-maker-autosave'

interface SavedState {
  version: number
  timestamp: number
  images: SavedImage[]
  texts: CollageText[]
  settings: CollageSettings
}

export interface SavedImage extends Omit<CollageImage, 'file' | 'url'> {
  dataUrl: string // Base64-kodiertes Bild (komprimiert)
}

/**
 * Migration für ältere Speicherstände ohne sourceId: verknüpft Canvas-Instanzen
 * wieder mit ihrem Galerie-Template. Template und Instanzen desselben Bildes
 * teilen identischen dataUrl-Inhalt – da die Blob-URLs beim Wiederherstellen neu
 * erzeugt werden, ist der dataUrl die einzige stabile Gemeinsamkeit.
 * Mutiert die übergebenen Objekte (setzt sourceId nur, wenn es noch fehlt).
 */
export function relinkGalleryInstances(images: SavedImage[]): void {
  const templateIdByDataUrl = new Map<string, string>()
  for (const img of images) {
    if (img.isGalleryTemplate === true && img.dataUrl) {
      if (!templateIdByDataUrl.has(img.dataUrl)) {
        templateIdByDataUrl.set(img.dataUrl, img.id)
      }
    }
  }
  for (const img of images) {
    if (img.isGalleryTemplate !== true && !img.sourceId && img.dataUrl) {
      const tplId = templateIdByDataUrl.get(img.dataUrl)
      if (tplId) img.sourceId = tplId
    }
  }
}

/**
 * Signatur aller speicherrelevanten Eigenschaften von Bildern und Texten.
 * Ändert sie sich, ist eine neue automatische Sicherung fällig.
 */
export function contentSignature(images: readonly CollageImage[], texts: readonly CollageText[]) {
  return JSON.stringify([images.map(({ file: _file, ...rest }) => rest), texts])
}

export function useAutoSave() {
  const collage = useCollageStore()
  const isRestoring = ref(false)
  const lastSaveTime = ref<number | null>(null)
  const saveTimeout = ref<number | null>(null)
  const saveError = ref<string | null>(null)

  // Komprimiert und konvertiert ein Bild (Blob- oder Data-URL) zu einer
  // JPEG-Data-URL. Data-URLs werden ebenfalls neu komprimiert. Mit keepAlpha
  // wird PNG erzeugt (Transparenz, z. B. nach "Verzerrung übernehmen").
  async function compressAndConvert(
    sourceUrl: string,
    maxSize: number = AUTOSAVE_MAX_IMAGE_PX,
    keepAlpha = false
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image()

      // WICHTIG: crossOrigin NICHT bei blob:/data: URLs setzen!
      // Diese URLs sind lokal und brauchen kein CORS
      if (!sourceUrl.startsWith('blob:') && !sourceUrl.startsWith('data:')) {
        img.crossOrigin = 'anonymous'
      }

      img.onload = () => {
        try {
          const canvas = document.createElement('canvas')

          // Neue Dimensionen unter Beibehaltung des Seitenverhältnisses
          const { width, height } = fitWithin(img.naturalWidth, img.naturalHeight, maxSize)
          canvas.width = width
          canvas.height = height

          const ctx = canvas.getContext('2d')
          if (!ctx) {
            reject(new Error('Could not get canvas context'))
            return
          }

          ctx.drawImage(img, 0, 0, width, height)

          // Als JPEG mit reduzierter Qualität speichern (PNG, wenn Transparenz nötig)
          resolve(
            keepAlpha
              ? canvas.toDataURL('image/png')
              : canvas.toDataURL('image/jpeg', AUTOSAVE_JPEG_QUALITY)
          )
        } catch (e) {
          reject(e)
        }
      }

      img.onerror = (e) => {
        if (!sourceUrl.startsWith('data:')) {
          console.error('Image load error for URL:', sourceUrl.substring(0, 50), e)
        }
        reject(new Error('Image load failed'))
      }
      img.src = sourceUrl
    })
  }

  // Komprimiert alle Canvas-/Galerie-Bilder; fehlerhafte Bilder werden übersprungen
  async function buildSavedImages(maxSize?: number): Promise<SavedImage[]> {
    const savedImages: SavedImage[] = []
    for (const img of collage.images) {
      try {
        // Skip images with missing or revoked URLs
        if (!img.url) continue

        const dataUrl = await compressAndConvert(img.url, maxSize, !!img.shapeQuad)
        if (dataUrl) {
          const { file: _file, url: _url, ...rest } = img
          savedImages.push({ ...rest, dataUrl })
        }
      } catch (e) {
        console.warn(`Failed to convert image ${img.id}:`, e)
      }
    }
    return savedImages
  }

  // Komprimiert das Hintergrundbild (kleineres Thumbnail); null bei Fehler/ohne Bild
  async function buildBackgroundDataUrl(maxSize: number): Promise<string | null> {
    if (!collage.settings.backgroundImage.url) return null
    try {
      return await compressAndConvert(collage.settings.backgroundImage.url, maxSize)
    } catch (e) {
      console.warn('Failed to convert background image:', e)
      return null
    }
  }

  function buildState(images: SavedImage[], backgroundDataUrl: string | null): SavedState {
    return {
      version: 1,
      timestamp: Date.now(),
      images,
      texts: JSON.parse(JSON.stringify(collage.texts)),
      settings: {
        ...JSON.parse(JSON.stringify(collage.settings)),
        backgroundImage: {
          ...collage.settings.backgroundImage,
          url: backgroundDataUrl,
        },
      },
    }
  }

  // Speichert den aktuellen Zustand in LocalStorage
  async function saveState() {
    if (isRestoring.value) return

    try {
      // Nur speichern wenn es etwas zu speichern gibt
      const hasContent = collage.images.length > 0 || collage.texts.length > 0

      if (!hasContent) {
        // Lösche alte Daten wenn nichts mehr vorhanden
        localStorage.removeItem(STORAGE_KEY)
        saveError.value = null
        return
      }

      // Konvertiere und komprimiere alle Bild-URLs; Hintergrund als kleineres Thumbnail
      const savedImages = await buildSavedImages()
      const backgroundDataUrl = await buildBackgroundDataUrl(300)
      const state = buildState(savedImages, backgroundDataUrl)

      // Speichern nur wenn Bilder oder Texte vorhanden
      if (state.images.length > 0 || state.texts.length > 0) {
        const jsonString = JSON.stringify(state)

        // Prüfe Größe vor dem Speichern
        const sizeInMB = (jsonString.length * 2) / (1024 * 1024)

        if (sizeInMB > 4.5) {
          // Zu groß - versuche mit noch kleineren Bildern
          console.warn(
            `Auto-save: Daten zu groß (${sizeInMB.toFixed(2)}MB), versuche kleinere Thumbnails...`
          )
          await saveStateWithSmallerImages(200)
          return
        }

        try {
          localStorage.setItem(STORAGE_KEY, jsonString)
          lastSaveTime.value = Date.now()
          saveError.value = null
          console.log(
            `Auto-save: ${state.images.length} Bilder, ${state.texts.length} Texte gespeichert (${sizeInMB.toFixed(2)}MB)`
          )
        } catch (storageError) {
          if (storageError instanceof DOMException && storageError.name === 'QuotaExceededError') {
            console.warn('Auto-save: Speicherplatz überschritten, versuche kleinere Thumbnails...')
            await saveStateWithSmallerImages(200)
          } else {
            throw storageError
          }
        }
      }
    } catch (error) {
      console.error('Auto-save Fehler:', error)
      saveError.value = 'Speicherfehler'
    }
  }

  // Speichert mit noch kleineren Bildern wenn Quota überschritten
  async function saveStateWithSmallerImages(maxSize: number) {
    try {
      const savedImages = await buildSavedImages(maxSize)
      const backgroundDataUrl = await buildBackgroundDataUrl(150)
      const state = buildState(savedImages, backgroundDataUrl)

      if (state.images.length > 0 || state.texts.length > 0) {
        const jsonString = JSON.stringify(state)
        const sizeInMB = (jsonString.length * 2) / (1024 * 1024)

        try {
          localStorage.setItem(STORAGE_KEY, jsonString)
          lastSaveTime.value = Date.now()
          saveError.value = null
          console.log(
            `Auto-save: ${state.images.length} Bilder mit kleineren Thumbnails gespeichert (${sizeInMB.toFixed(2)}MB)`
          )
        } catch (storageError) {
          if (storageError instanceof DOMException && storageError.name === 'QuotaExceededError') {
            // Letzter Versuch: nur Metadaten ohne Bilder speichern
            console.warn('Auto-save: Immer noch zu groß, speichere nur Metadaten...')
            saveError.value = 'Zu viele/große Bilder für Auto-Save'

            // Speichere wenigstens die Positionen und Einstellungen
            const metaState: SavedState = {
              version: 1,
              timestamp: Date.now(),
              images: savedImages.map((img) => ({ ...img, dataUrl: '' })),
              texts: state.texts,
              settings: {
                ...state.settings,
                backgroundImage: { ...state.settings.backgroundImage, url: null },
              },
            }
            localStorage.setItem(STORAGE_KEY, JSON.stringify(metaState))
          } else {
            throw storageError
          }
        }
      }
    } catch (error) {
      console.error('Auto-save mit kleineren Bildern fehlgeschlagen:', error)
      saveError.value = 'Speicherfehler'
    }
  }

  // Stellt den Zustand aus LocalStorage wieder her
  async function restoreState(): Promise<boolean> {
    try {
      const savedData = localStorage.getItem(STORAGE_KEY)
      if (!savedData) return false

      const state: SavedState = JSON.parse(savedData)

      // Prüfe Version
      if (state.version !== 1) {
        console.warn('Inkompatible Auto-save Version')
        return false
      }

      // Prüfe ob Daten vorhanden sind
      if (state.images.length === 0 && state.texts.length === 0) {
        return false
      }

      isRestoring.value = true

      // Stelle Settings wieder her
      collage.updateSettings({
        width: state.settings.width,
        height: state.settings.height,
        backgroundColor: state.settings.backgroundColor,
        layout: state.settings.layout,
        gridEnabled: state.settings.gridEnabled,
        gridSize: state.settings.gridSize,
        cornerRadius: state.settings.cornerRadius ?? 0,
        imageGapX: state.settings.imageGapX ?? DEFAULT_IMAGE_GAP,
        imageGapY: state.settings.imageGapY ?? DEFAULT_IMAGE_GAP,
      })

      // Canvas-Rahmen wiederherstellen (mit Defaults für ältere Speicherstände)
      if (state.settings.border) {
        collage.updateCanvasBorder(state.settings.border)
      }

      // Hintergrundbild wiederherstellen
      if (state.settings.backgroundImage.url) {
        collage.settings.backgroundImage = {
          ...state.settings.backgroundImage,
        }
      }

      // Ältere Speicherstände ohne sourceId wieder verknüpfen (Migration)
      relinkGalleryInstances(state.images)

      // Konvertiere Base64 zurück zu Blob-URLs und stelle Bilder wieder her
      for (const savedImg of state.images) {
        if (!savedImg.dataUrl) continue

        try {
          // Erstelle Blob aus Base64
          const response = await fetch(savedImg.dataUrl)
          const blob = await response.blob()
          const url = URL.createObjectURL(blob)

          // Erstelle File-Objekt (für Kompatibilität); PNG bei transparenten Bildern
          const isPng = blob.type === 'image/png'
          const file = new File([blob], `restored-${savedImg.id}.${isPng ? 'png' : 'jpg'}`, {
            type: isPng ? 'image/png' : 'image/jpeg',
          })

          // Füge Bild zum Store hinzu
          const restoredImage: CollageImage = {
            id: savedImg.id,
            file,
            url,
            x: savedImg.x,
            y: savedImg.y,
            width: savedImg.width,
            height: savedImg.height,
            rotation: savedImg.rotation,
            zIndex: savedImg.zIndex,
            opacity: savedImg.opacity,
            borderRadius: savedImg.borderRadius,
            borderEnabled: savedImg.borderEnabled,
            borderWidth: savedImg.borderWidth,
            borderColor: savedImg.borderColor,
            borderStyle: savedImg.borderStyle,
            borderShadowEnabled: savedImg.borderShadowEnabled,
            borderShadowOffsetX: savedImg.borderShadowOffsetX,
            borderShadowOffsetY: savedImg.borderShadowOffsetY,
            borderShadowBlur: savedImg.borderShadowBlur,
            borderShadowColor: savedImg.borderShadowColor,
            shadowEnabled: savedImg.shadowEnabled,
            shadowOffsetX: savedImg.shadowOffsetX,
            shadowOffsetY: savedImg.shadowOffsetY,
            shadowBlur: savedImg.shadowBlur,
            shadowColor: savedImg.shadowColor,
            brightness: savedImg.brightness ?? 100,
            contrast: savedImg.contrast ?? 100,
            highlights: savedImg.highlights ?? 0,
            shadows: savedImg.shadows ?? 0,
            saturation: savedImg.saturation ?? 100,
            warmth: savedImg.warmth ?? 0,
            sharpness: savedImg.sharpness ?? 0,
            flipHorizontal: savedImg.flipHorizontal ?? false,
            flipVertical: savedImg.flipVertical ?? false,
            skewX: savedImg.skewX ?? 0,
            skewY: savedImg.skewY ?? 0,
            distortEnabled: savedImg.distortEnabled ?? false,
            cornerOffsets: savedImg.cornerOffsets ?? undefined,
            shapeQuad: savedImg.shapeQuad ?? undefined,
            crop: savedImg.crop ?? undefined,
            isGalleryTemplate: savedImg.isGalleryTemplate,
            sourceId: savedImg.sourceId,
          }

          collage.images.push(restoredImage)
        } catch (imgError) {
          console.warn(`Failed to restore image ${savedImg.id}:`, imgError)
        }
      }

      // Stelle Texte wieder her
      state.texts.forEach((txt) => {
        collage.texts.push({ ...txt })
      })

      isRestoring.value = false
      lastSaveTime.value = state.timestamp
      console.log(
        'Auto-save: Collage wiederhergestellt',
        new Date(state.timestamp).toLocaleTimeString()
      )

      return true
    } catch (error) {
      console.error('Auto-save Wiederherstellungsfehler:', error)
      isRestoring.value = false
      return false
    }
  }

  // Löscht den gespeicherten Zustand
  function clearSavedState() {
    localStorage.removeItem(STORAGE_KEY)
    lastSaveTime.value = null
    saveError.value = null
  }

  // Debounced Save - speichert nach einer Verzögerung
  function scheduleSave() {
    if (saveTimeout.value) {
      clearTimeout(saveTimeout.value)
    }
    saveTimeout.value = window.setTimeout(() => {
      saveState()
    }, AUTOSAVE_DEBOUNCE_MS)
  }

  // Watcher für automatisches Speichern
  function setupAutoSave() {
    // Beobachte alle relevanten Änderungen
    watch(
      () => [collage.images.length, collage.texts.length, JSON.stringify(collage.settings)],
      () => {
        if (!isRestoring.value) {
          scheduleSave()
        }
      }
    )

    // Zusätzlicher Watcher für tiefe Änderungen an einzelnen Bildern/Texten:
    // neben Position/Größe/Drehung auch Filter, Effekte, Rahmen, Zuschnitt,
    // Ebenenreihenfolge sowie Inhalt und Gestaltung der Texte. (File-Objekte
    // sind nicht serialisierbar und für die Erkennung unerheblich.)
    watch(
      () => contentSignature(collage.images, collage.texts),
      () => {
        if (!isRestoring.value) {
          scheduleSave()
        }
      }
    )

    // Speichern vor dem Schließen des Fensters
    window.addEventListener('beforeunload', () => {
      if (collage.images.length > 0 || collage.texts.length > 0) {
        try {
          const savedData = localStorage.getItem(STORAGE_KEY)
          if (savedData) {
            const state = JSON.parse(savedData)
            state.timestamp = Date.now()
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
          }
        } catch (e) {
          console.warn('beforeunload save failed:', e)
        }
      }
    })
  }

  // Prüft ob gespeicherte Daten vorhanden sind
  function hasSavedState(): boolean {
    try {
      const savedData = localStorage.getItem(STORAGE_KEY)
      if (!savedData) {
        console.log('Auto-save: Keine gespeicherten Daten gefunden')
        return false
      }

      const state: SavedState = JSON.parse(savedData)
      // Prüfe ob es Bilder MIT dataUrl gibt oder Texte
      const hasImages = state.images.some((img) => img.dataUrl && img.dataUrl.length > 0)
      const hasTexts = state.texts.length > 0
      const hasContent = hasImages || hasTexts

      if (hasContent) {
        console.log(
          `Auto-save: Gespeicherte Daten gefunden - ${state.images.filter((i) => i.dataUrl).length} Bilder, ${state.texts.length} Texte`
        )
      }

      return hasContent
    } catch (error) {
      console.error('Auto-save: Fehler beim Prüfen der gespeicherten Daten:', error)
      return false
    }
  }

  // Gibt das Speicherdatum zurück
  function getSaveDate(): Date | null {
    const savedData = localStorage.getItem(STORAGE_KEY)
    if (!savedData) return null

    try {
      const state: SavedState = JSON.parse(savedData)
      return new Date(state.timestamp)
    } catch {
      return null
    }
  }

  return {
    saveState,
    restoreState,
    clearSavedState,
    setupAutoSave,
    hasSavedState,
    getSaveDate,
    lastSaveTime,
    isRestoring,
    saveError,
  }
}
