export interface PdfOptions {
  canvas: HTMLCanvasElement
  filename?: string
  /** 0–1. Unter 1: JPEG in dieser Qualität; 1 oder ohne Angabe: verlustfreies PNG. */
  quality?: number
}

// Pixel → mm bei 96 DPI (Standard-Bildschirmauflösung)
const PX_TO_MM = 25.4 / 96

/**
 * Bilddaten für das PDF: unter 100 % Qualität als JPEG (kleinere Datei),
 * sonst – oder ohne Angabe – verlustfrei als PNG. JPEG kennt keine
 * Transparenz, deshalb wird vorher auf Weiß (Papierfarbe) abgeflacht, damit
 * z. B. runde Leinwandecken nicht schwarz werden.
 */
function pdfImageData(
  canvas: HTMLCanvasElement,
  quality: number | undefined
): { data: string; format: 'PNG' | 'JPEG' } {
  if (quality !== undefined && quality < 1) {
    const flat = document.createElement('canvas')
    flat.width = canvas.width
    flat.height = canvas.height
    const ctx = flat.getContext('2d')
    if (ctx) {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, flat.width, flat.height)
      ctx.drawImage(canvas, 0, 0)
      return { data: flat.toDataURL('image/jpeg', quality), format: 'JPEG' }
    }
  }
  return { data: canvas.toDataURL('image/png'), format: 'PNG' }
}

export async function exportToPdf({ canvas, filename, quality }: PdfOptions): Promise<void> {
  const widthPx = canvas.width
  const heightPx = canvas.height
  const widthMm = widthPx * PX_TO_MM
  const heightMm = heightPx * PX_TO_MM

  const orientation = widthPx >= heightPx ? 'landscape' : 'portrait'

  // jsPDF (inkl. pako/fflate) erst beim PDF-Export laden, nicht mit dem Haupt-Bundle.
  const { jsPDF } = await import('jspdf')

  // mm-Einheiten vermeiden px_scaling-Artefakte
  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format: [widthMm, heightMm],
  })

  // SLOW = beste (verlustfreie) Kompression des PNG-Datenstroms in jsPDF
  const { data, format } = pdfImageData(canvas, quality)
  pdf.addImage(data, format, 0, 0, widthMm, heightMm, undefined, 'SLOW')

  pdf.save(filename ?? `collage-${Date.now()}.pdf`)
}
