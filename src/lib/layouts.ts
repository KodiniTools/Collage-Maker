import type { CollageImage, LayoutType } from '@/types'

/** Abstand zwischen den Bildern eines Layouts in px (horizontal/vertikal). */
export interface LayoutGaps {
  x: number
  y: number
}

/** Standardabstand: entspricht den bisherigen 2 × 5 px Zellrand. */
export const DEFAULT_IMAGE_GAP = 10
/** Fester Außenrand der Raster-Layouts zur Leinwandkante in px. */
const GRID_MARGIN = 5
/** Kleinste Zellgröße, auf die ein großer Abstand die Bilder schrumpfen darf. */
const MIN_GRID_CELL = 20

/** Ungültige Werte → Standard; negative → 0; so groß, dass Zellen ≥ MIN_GRID_CELL bleiben. */
function clampGridGap(gap: number, size: number, count: number): number {
  const value = Number.isFinite(gap) ? Math.max(0, gap) : DEFAULT_IMAGE_GAP
  if (count < 2) return value
  const max = (size - 2 * GRID_MARGIN - count * MIN_GRID_CELL) / (count - 1)
  return Math.max(0, Math.min(value, max))
}

/**
 * Raster mit exakten Abständen: Jedes Bild wird seitenverhältnistreu in eine
 * Zellbox eingepasst, deren Größe sich aus Leinwand, Außenrand und Abständen
 * ergibt. Danach werden Spalten (breitestes Bild) und Zeilen (höchstes Bild)
 * dicht mit gapX/gapY aneinandergereiht und der Block zentriert. Die Leinwand
 * wird nie verändert; bei großen Abständen werden die Bilder kleiner.
 */
function layoutGrid(
  images: CollageImage[],
  cols: number,
  rows: number,
  w: number,
  h: number,
  gaps: LayoutGaps
): void {
  if (images.length === 0) return
  const gapX = clampGridGap(gaps.x, w, cols)
  const gapY = clampGridGap(gaps.y, h, rows)
  const boxWidth = (w - 2 * GRID_MARGIN - (cols - 1) * gapX) / cols
  const boxHeight = (h - 2 * GRID_MARGIN - (rows - 1) * gapY) / rows

  const usedCols = Math.min(cols, images.length)
  const usedRows = Math.ceil(images.length / cols)
  const colWidths = new Array<number>(cols).fill(0)
  const rowHeights = new Array<number>(Math.max(rows, usedRows)).fill(0)

  images.forEach((img, index) => {
    fitImage(img, 0, 0, boxWidth, boxHeight, 0)
    const col = index % cols
    const row = Math.floor(index / cols)
    colWidths[col] = Math.max(colWidths[col], img.width)
    rowHeights[row] = Math.max(rowHeights[row], img.height)
  })

  // Leere Spalten/Zeilen (weniger Bilder als Felder) bekommen die Größe der
  // belegten, damit der Block die Form des vollen Rasters behält und die
  // Bilder wie bisher oben links beginnen.
  const typicalWidth = Math.max(...colWidths.slice(0, usedCols))
  const typicalHeight = Math.max(...rowHeights.slice(0, usedRows))
  colWidths.fill(typicalWidth, usedCols)
  rowHeights.fill(typicalHeight, usedRows)

  const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)
  const blockWidth = sum(colWidths) + (colWidths.length - 1) * gapX
  const blockHeight = sum(rowHeights) + (rowHeights.length - 1) * gapY

  const colStarts: number[] = []
  let cursorX = (w - blockWidth) / 2
  colWidths.forEach((cw) => {
    colStarts.push(cursorX)
    cursorX += cw + gapX
  })
  const rowStarts: number[] = []
  let cursorY = (h - blockHeight) / 2
  rowHeights.forEach((rh) => {
    rowStarts.push(cursorY)
    cursorY += rh + gapY
  })

  images.forEach((img, index) => {
    const col = index % cols
    const row = Math.floor(index / cols)
    img.x = colStarts[col] + (colWidths[col] - img.width) / 2
    img.y = rowStarts[row] + (rowHeights[row] - img.height) / 2
  })
}

export function fitImage(
  img: { x: number; y: number; width: number; height: number; rotation: number },
  cellX: number,
  cellY: number,
  cellWidth: number,
  cellHeight: number,
  padding = 5,
  paddingY = padding
): void {
  const aspectRatio = img.width / img.height
  // Mindestens 1 px Platz, damit sehr große Abstände kein Bild auf 0 oder
  // negative Größe schrumpfen lassen.
  const availableWidth = Math.max(1, cellWidth - padding * 2)
  const availableHeight = Math.max(1, cellHeight - paddingY * 2)

  let newWidth: number
  let newHeight: number

  if (availableWidth / availableHeight > aspectRatio) {
    // Zelle ist breiter als Bild - Höhe bestimmt
    newHeight = availableHeight
    newWidth = availableHeight * aspectRatio
  } else {
    // Zelle ist höher als Bild - Breite bestimmt
    newWidth = availableWidth
    newHeight = availableWidth / aspectRatio
  }

  // Bild in der Zelle zentrieren
  const offsetX = (cellWidth - newWidth) / 2
  const offsetY = (cellHeight - newHeight) / 2

  img.x = cellX + offsetX
  img.y = cellY + offsetY
  img.width = newWidth
  img.height = newHeight
  img.rotation = 0
}

export function computeLayout(
  layout: LayoutType,
  images: CollageImage[],
  canvasWidth: number,
  canvasHeight: number,
  gaps: LayoutGaps = { x: DEFAULT_IMAGE_GAP, y: DEFAULT_IMAGE_GAP }
): void {
  const w = canvasWidth
  const h = canvasHeight
  // Nicht-Raster-Layouts: halber Abstand als Zellrand je Seite, sodass
  // zwischen zwei Zellen mindestens der eingestellte Abstand liegt.
  const padX = Number.isFinite(gaps.x) ? Math.max(0, gaps.x) / 2 : DEFAULT_IMAGE_GAP / 2
  const padY = Number.isFinite(gaps.y) ? Math.max(0, gaps.y) / 2 : DEFAULT_IMAGE_GAP / 2
  const fit = (
    img: CollageImage,
    cellX: number,
    cellY: number,
    cellWidth: number,
    cellHeight: number
  ) => fitImage(img, cellX, cellY, cellWidth, cellHeight, padX, padY)

  // Grid-basierte Layouts (bestehend)
  if (layout === 'grid-2x2' || layout === 'grid-3x3' || layout === 'grid-2x3') {
    const cols = layout === 'grid-2x2' ? 2 : layout === 'grid-3x3' ? 3 : 2
    const baseRows = layout === 'grid-2x2' ? 2 : layout === 'grid-3x3' ? 3 : 3
    // Mehr Bilder als Felder: zusätzliche Zeilen anlegen, damit alle Bilder
    // innerhalb der Leinwand bleiben (statt unterhalb herauszulaufen).
    const rows = Math.max(baseRows, Math.ceil(images.length / cols))

    layoutGrid(images, cols, rows, w, h, gaps)
  }
  // Magazin-Layout: Großes Bild links, kleinere rechts gestapelt
  else if (layout === 'magazine') {
    const rightImages = images.length - 1
    const rightRows = Math.max(rightImages, 1)

    images.forEach((img, index) => {
      if (index === 0) {
        // Großes Hauptbild links (2/3 Breite, volle Höhe)
        fit(img, 0, 0, w * 0.65, h)
      } else {
        // Bilder rechts gleichmäßig vertikal verteilen
        const rightIndex = index - 1
        const rowHeight = h / rightRows
        fit(img, w * 0.65, rightIndex * rowHeight, w * 0.35, rowHeight)
      }
    })
  }
  // Spotlight-Layout: Ein großes Bild oben, 3 kleinere unten
  else if (layout === 'spotlight') {
    images.forEach((img, index) => {
      if (index === 0) {
        // Großes Spotlight-Bild oben (70% Höhe)
        fit(img, 0, 0, w, h * 0.7)
      } else if (index >= 1 && index <= 3) {
        // 3 kleinere Bilder unten nebeneinander
        const col = index - 1
        fit(img, (w / 3) * col, h * 0.7, w / 3, h * 0.3)
      } else {
        // Weitere Bilder in zweiter Reihe unten
        const col = (index - 4) % 3
        fit(img, (w / 3) * col, h * 0.85, w / 3, h * 0.15)
      }
    })
  }
  // Hero-Layout: Großes Bild oben, kleinere unten in einer Reihe
  else if (layout === 'hero') {
    images.forEach((img, index) => {
      if (index === 0) {
        // Hero-Bild oben (60% Höhe)
        fit(img, 0, 0, w, h * 0.6)
      } else {
        // Kleinere Bilder unten nebeneinander
        const cols = Math.max(images.length - 1, 1)
        const col = index - 1
        fit(img, (w / cols) * col, h * 0.6, w / cols, h * 0.4)
      }
    })
  }
  // Sidebar-Layout: Schmale Sidebar links, großer Bereich rechts
  else if (layout === 'sidebar') {
    const sidebarWidth = w * 0.25
    const mainWidth = w * 0.75
    const sidebarCount = Math.min(images.length, 3)
    const mainCount = Math.max(images.length - 3, 0)

    images.forEach((img, index) => {
      if (index < sidebarCount) {
        // Sidebar-Bilder links (gleichmäßig verteilt)
        const sidebarRows = sidebarCount
        fit(img, 0, (h / sidebarRows) * index, sidebarWidth, h / sidebarRows)
      } else if (mainCount === 1) {
        // Ein großes Bild rechts
        fit(img, sidebarWidth, 0, mainWidth, h)
      } else {
        // Mehrere Bilder rechts in einem Grid
        const rightIndex = index - sidebarCount
        const cols = mainCount <= 2 ? 1 : 2
        const rows = Math.ceil(mainCount / cols)
        const col = rightIndex % cols
        const row = Math.floor(rightIndex / cols)
        fit(
          img,
          sidebarWidth + (mainWidth / cols) * col,
          (h / rows) * row,
          mainWidth / cols,
          h / rows
        )
      }
    })
  }
  // Mosaic-Layout: Verschiedene Größen in Mosaic-Anordnung
  else if (layout === 'mosaic') {
    const positions = [
      { x: 0, y: 0, w: 0.5, h: 0.5 },
      { x: 0.5, y: 0, w: 0.25, h: 0.33 },
      { x: 0.75, y: 0, w: 0.25, h: 0.33 },
      { x: 0.5, y: 0.33, w: 0.5, h: 0.34 },
      { x: 0, y: 0.5, w: 0.33, h: 0.5 },
      { x: 0.33, y: 0.5, w: 0.34, h: 0.5 },
      { x: 0.67, y: 0.67, w: 0.33, h: 0.33 },
    ]

    images.forEach((img, index) => {
      const pos = positions[index % positions.length]
      fit(img, w * pos.x, h * pos.y, w * pos.w, h * pos.h)
    })
  }
  // Diagonal-Layout: Bilder diagonal angeordnet
  else if (layout === 'diagonal') {
    const imgSize = Math.min(w, h) * 0.4

    images.forEach((img, index) => {
      if (index < 4) {
        const offsetX = (w - imgSize) * (index / 3)
        const offsetY = (h - imgSize) * (index / 3)
        fit(img, offsetX, offsetY, imgSize, imgSize)
      } else {
        // Weitere Bilder in Ecken
        const corner = (index - 4) % 4
        const x = corner % 2 === 0 ? 0 : w - imgSize / 2
        const y = corner < 2 ? 0 : h - imgSize / 2
        fit(img, x, y, imgSize / 2, imgSize / 2)
      }
    })
  }
  // Panorama-Layout: Breites Bild oben, kleinere Bilder darunter in einer Reihe
  else if (layout === 'panorama') {
    const topHeight = h * 0.55
    const bottomHeight = h * 0.45
    const bottomCount = Math.max(images.length - 1, 1)

    images.forEach((img, index) => {
      if (index === 0) {
        // Großes Panoramabild oben
        fit(img, 0, 0, w, topHeight)
      } else {
        // Bilder unten in einer Reihe
        const col = index - 1
        const colWidth = w / bottomCount
        fit(img, colWidth * col, topHeight, colWidth, bottomHeight)
      }
    })
  }
  // Focus-Layout: Großes zentrales Bild, kleinere drumherum
  else if (layout === 'focus') {
    const centerSize = Math.min(w, h) * 0.55
    const centerX = (w - centerSize) / 2
    const centerY = (h - centerSize) / 2
    const cornerSize = Math.min(w, h) * 0.25

    images.forEach((img, index) => {
      if (index === 0) {
        // Großes zentriertes Hauptbild
        fit(img, centerX, centerY, centerSize, centerSize)
      } else {
        // Kleinere Bilder in den Ecken und an den Seiten
        const positions = [
          { x: 0, y: 0 }, // Oben links
          { x: w - cornerSize, y: 0 }, // Oben rechts
          { x: 0, y: h - cornerSize }, // Unten links
          { x: w - cornerSize, y: h - cornerSize }, // Unten rechts
          { x: (w - cornerSize) / 2, y: 0 }, // Oben mitte
          { x: (w - cornerSize) / 2, y: h - cornerSize }, // Unten mitte
          { x: 0, y: (h - cornerSize) / 2 }, // Links mitte
          { x: w - cornerSize, y: (h - cornerSize) / 2 }, // Rechts mitte
        ]
        const pos = positions[(index - 1) % positions.length]
        fit(img, pos.x, pos.y, cornerSize, cornerSize)
      }
    })
  }
  // Triptych-Layout: Drei Spalten, mittlere ist größer
  else if (layout === 'triptych') {
    const sideWidth = w * 0.25
    const centerWidth = w * 0.5

    images.forEach((img, index) => {
      if (index === 0) {
        // Großes mittleres Bild
        fit(img, sideWidth, 0, centerWidth, h)
      } else if (index === 1) {
        // Linkes Bild
        fit(img, 0, 0, sideWidth, h)
      } else if (index === 2) {
        // Rechtes Bild
        fit(img, sideWidth + centerWidth, 0, sideWidth, h)
      } else {
        // Weitere Bilder: verteile auf linke und rechte Spalte
        const sideIndex = index - 3
        const isLeft = sideIndex % 2 === 0
        const rowIndex = Math.floor(sideIndex / 2)
        const rowsPerSide = Math.ceil((images.length - 3) / 2)
        const rowHeight = h / Math.max(rowsPerSide, 1)

        if (isLeft) {
          fit(img, 0, rowHeight * rowIndex, sideWidth, rowHeight)
        } else {
          fit(img, sideWidth + centerWidth, rowHeight * rowIndex, sideWidth, rowHeight)
        }
      }
    })
  }
  // Masonry-Layout: Pinterest-ähnlich mit variablen Höhen
  else if (layout === 'masonry') {
    const cols = 3
    const colWidth = w / cols
    const colHeights = [0, 0, 0] // Track der Höhe jeder Spalte

    // Vordefinierte Höhenvariationen für visuelles Interesse
    const heightVariations = [0.35, 0.45, 0.4, 0.5, 0.35, 0.45, 0.4, 0.3, 0.45]

    // 1. Durchlauf: Zellen den jeweils kürzesten Spalten zuweisen
    const cells = images.map((_img, index) => {
      const minHeight = Math.min(...colHeights)
      const col = colHeights.indexOf(minHeight)
      const cellHeight = h * heightVariations[index % heightVariations.length]
      const cell = { col, y: colHeights[col], height: cellHeight }
      colHeights[col] += cellHeight
      return cell
    })

    // 2. Durchlauf: Ist die höchste Spalte höher als die Leinwand, alle Zellen
    // gleichmäßig stauchen, damit kein Bild unten herausläuft.
    const tallest = Math.max(...colHeights)
    const scale = tallest > h ? h / tallest : 1

    images.forEach((img, index) => {
      const cell = cells[index]
      fit(img, cell.col * colWidth, cell.y * scale, colWidth, cell.height * scale)
    })
  }
}
