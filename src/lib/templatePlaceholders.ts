/**
 * Platzhaltertexte vorgefertigter Vorlagen (z. B. „Gutschein“, „Einladung“).
 * Reine Funktionen ohne Vue/Pinia, damit sie direkt testbar sind.
 */
import type { CollageText } from '@/types'
import { availableFonts } from '@/assets/fonts/fontList'

/** Platzhaltertext in `default-templates.json`: Inhalt kommt als i18n-Schlüssel. */
export interface TemplatePlaceholderText {
  textKey: string
  x: number
  y: number
  fontSize: number
  fontFamily: string
  color: string
  textAlign?: CollageText['textAlign']
}

/**
 * Platzhalter in bearbeitbare Textebenen übersetzen. Jede Ebene bekommt eine
 * neue ID und liegt über `startZ`, damit sie nichts Vorhandenes verdeckt.
 */
export function buildPlaceholderTexts(
  defs: readonly TemplatePlaceholderText[],
  translate: (key: string) => string,
  startZ: number
): CollageText[] {
  return defs.map((def, index) => ({
    id: crypto.randomUUID(),
    text: translate(def.textKey),
    x: def.x,
    y: def.y,
    fontSize: def.fontSize,
    fontFamily: def.fontFamily,
    color: def.color,
    rotation: 0,
    zIndex: startZ + index + 1,
    fontWeight: 400,
    fontStyle: 'normal',
    textAlign: def.textAlign ?? 'center',
    shadowEnabled: false,
    shadowOffsetX: 2,
    shadowOffsetY: 2,
    shadowBlur: 4,
    shadowColor: '#000000',
    strokeEnabled: false,
    strokeColor: '#ffffff',
    strokeWidth: 2,
    letterSpacing: 0,
    opacity: 1,
  }))
}

/**
 * Mitgelieferte Schriften der Platzhalter vorladen, damit die Leinwand sie
 * sofort richtig zeichnet. Fehler werden ignoriert (font-display: swap greift).
 */
export async function preloadPlaceholderFonts(
  defs: readonly TemplatePlaceholderText[] | undefined
): Promise<void> {
  if (!defs?.length || typeof document === 'undefined' || !document.fonts) return
  const families = [...new Set(defs.map((d) => d.fontFamily))].filter((f) =>
    availableFonts.includes(f)
  )
  await Promise.all(
    families.map((family) => document.fonts.load(`48px "${family}"`).catch(() => undefined))
  )
}
