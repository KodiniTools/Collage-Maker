import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCollageStore } from '@/stores/collage'
import { useToastStore } from '@/stores/toast'
import { compressImages, copyImagesInMemory } from '@/utils/imageCompression'

/** Höchstgröße pro Bilddatei. */
export const MAX_IMAGE_BYTES = 50 * 1024 * 1024

const KEEP_ORIGINAL_KEY = 'collage:keepOriginalResolution'

function readKeepOriginal(): boolean {
  try {
    return localStorage.getItem(KEEP_ORIGINAL_KEY) === '1'
  } catch {
    return false
  }
}

/**
 * „Originalauflösung beibehalten“ – ein gemeinsamer Zustand für Upload,
 * Einfügen (Strg+V) und Ablegen auf der Leinwand. Als Präferenz im
 * localStorage gespeichert.
 */
export const keepOriginalResolution = ref(readKeepOriginal())
watch(
  keepOriginalResolution,
  (value) => {
    try {
      localStorage.setItem(KEEP_ORIGINAL_KEY, value ? '1' : '0')
    } catch {
      // localStorage nicht verfügbar: Einstellung gilt nur für diese Sitzung
    }
  },
  { flush: 'sync' }
)

/** Formate, die jeder unterstützte Browser darstellen kann (keine Vorab-Prüfung nötig). */
const SAFE_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/bmp',
  'image/svg+xml',
  'image/avif',
])

/** Versteckte bzw. Systemdateien aus Ordnern (z. B. .DS_Store) zählen nicht als übersprungen. */
function isSystemFile(file: File): boolean {
  return file.name.startsWith('.') || /^(thumbs\.db|desktop\.ini)$/i.test(file.name)
}

/** Prüft, ob der Browser die Bilddatei darstellen kann (z. B. HEIC meist nicht). */
function canDecode(file: File): Promise<boolean> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(true)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      resolve(false)
    }
    img.src = url
  })
}

export interface ImageSelection {
  /** Dateien, die übernommen werden. */
  accepted: File[]
  /** Anzahl übersprungener Dateien (kein Bild, zu groß oder nicht darstellbar). */
  skipped: number
}

/**
 * Trennt übernehmbare Bilder von Dateien, die übersprungen werden:
 * kein Bild, größer als 50 MB oder ein Format, das der Browser nicht anzeigen kann.
 */
export async function selectImportableImages(
  files: File[],
  decodable: (file: File) => Promise<boolean> = canDecode
): Promise<ImageSelection> {
  const candidates = files.filter((file) => !isSystemFile(file))
  const checks = await Promise.all(
    candidates.map(async (file) => {
      if (!file.type.startsWith('image/') || file.size > MAX_IMAGE_BYTES) return false
      if (SAFE_IMAGE_TYPES.has(file.type)) return true
      return decodable(file)
    })
  )
  const accepted = candidates.filter((_file, index) => checks[index])
  return { accepted, skipped: candidates.length - accepted.length }
}

/**
 * Gemeinsamer Weg für alle Bildquellen (Upload, Zwischenablage, Ablegen auf
 * der Leinwand): prüfen, optimieren oder im Original übernehmen, hinzufügen
 * und Rückmeldung geben – auch über übersprungene Dateien.
 */
export function useImageImport() {
  const collage = useCollageStore()
  const toast = useToastStore()
  const { t } = useI18n()
  const isProcessing = ref(false)

  /**
   * @param files Kandidaten (beliebige Dateien)
   * @param successKey i18n-Schlüssel der Erfolgsmeldung (mit `{count}`)
   * @returns Anzahl der übernommenen Bilder
   */
  async function importFiles(files: File[], successKey = 'toast.uploadSuccess'): Promise<number> {
    if (files.length === 0) return 0
    isProcessing.value = true
    try {
      const { accepted, skipped } = await selectImportableImages(files)
      if (accepted.length > 0) {
        const processed = keepOriginalResolution.value
          ? await copyImagesInMemory(accepted)
          : await compressImages(accepted)
        collage.addImages(processed)
        toast.notify(successKey, t(successKey, { count: accepted.length }))
      }
      if (skipped > 0) {
        toast.error(t('toast.filesSkipped', { count: skipped }), 6000)
      }
      return accepted.length
    } catch {
      toast.error(t('toast.uploadError'))
      return 0
    } finally {
      isProcessing.value = false
    }
  }

  return { importFiles, isProcessing, keepOriginal: keepOriginalResolution }
}
