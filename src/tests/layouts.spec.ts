import { describe, it, expect } from 'vitest'
import { fitImage, computeLayout } from '@/lib/layouts'
import type { CollageImage } from '@/types'
import { makeImg as baseMakeImg } from './helpers/makeImg'

function makeImg(id: string, width = 200, height = 150): CollageImage {
  return baseMakeImg(id, { width, height })
}

function makeImgs(count: number): CollageImage[] {
  return Array.from({ length: count }, (_, i) => makeImg(`img-${i}`))
}

describe('fitImage', () => {
  it('fits image into cell respecting aspect ratio', () => {
    const img = makeImg('a', 400, 200) // 2:1 ratio
    fitImage(img, 0, 0, 300, 300) // square cell
    // In a square cell, width-constrained: newWidth = 290, newHeight = 145
    expect(img.width).toBeCloseTo(290)
    expect(img.height).toBeCloseTo(145)
    expect(img.rotation).toBe(0)
  })

  it('centers image in cell', () => {
    const img = makeImg('a', 100, 100) // 1:1 ratio
    fitImage(img, 0, 0, 200, 400, 0) // tall cell, no padding
    // Height-constrained: newHeight = 400, newWidth = 400 — but cell width is 200
    // Width-constrained: newWidth = 200, newHeight = 200
    expect(img.width).toBeCloseTo(200)
    expect(img.height).toBeCloseTo(200)
    expect(img.y).toBeCloseTo(100) // centered vertically: (400-200)/2
  })

  it('respects padding parameter', () => {
    const img = makeImg('a', 1, 1) // 1:1
    fitImage(img, 0, 0, 100, 100, 10) // 10px padding each side
    expect(img.width).toBeCloseTo(80)
    expect(img.height).toBeCloseTo(80)
  })

  it('positions image relative to cell origin', () => {
    const img = makeImg('a', 1, 1)
    fitImage(img, 50, 100, 200, 200, 0)
    expect(img.x).toBeGreaterThanOrEqual(50)
    expect(img.y).toBeGreaterThanOrEqual(100)
  })
})

describe('computeLayout', () => {
  const W = 800
  const H = 600

  describe('grid-2x2', () => {
    it('places 4 images in a 2x2 grid', () => {
      const imgs = makeImgs(4)
      computeLayout('grid-2x2', imgs, W, H)
      // Top-left image should be in first cell
      expect(imgs[0].x).toBeGreaterThanOrEqual(0)
      expect(imgs[0].x).toBeLessThan(W / 2)
      // Second image should be in right column
      expect(imgs[1].x).toBeGreaterThanOrEqual(W / 2 - 1)
    })

    it('handles fewer than 4 images', () => {
      const imgs = makeImgs(2)
      expect(() => computeLayout('grid-2x2', imgs, W, H)).not.toThrow()
    })
  })

  describe('grid-3x3', () => {
    it('places images using 3 columns', () => {
      const imgs = makeImgs(6)
      computeLayout('grid-3x3', imgs, W, H)
      // 4th image (index 3) should start 2nd row, 1st column
      expect(imgs[3].x).toBeGreaterThanOrEqual(0)
      expect(imgs[3].x).toBeLessThan(W / 3)
    })
  })

  describe('grid-2x3', () => {
    it('uses 2 columns and 3 rows', () => {
      const imgs = makeImgs(6)
      computeLayout('grid-2x3', imgs, W, H)
      // 3rd image should be in second row, first column
      expect(imgs[2].x).toBeGreaterThanOrEqual(0)
      expect(imgs[2].x).toBeLessThan(W / 2)
    })
  })

  describe('magazine', () => {
    it('first image spans left 65%', () => {
      const imgs = makeImgs(3)
      computeLayout('magazine', imgs, W, H)
      expect(imgs[0].x).toBeLessThan(W * 0.65)
    })

    it('remaining images are on the right', () => {
      const imgs = makeImgs(3)
      computeLayout('magazine', imgs, W, H)
      expect(imgs[1].x).toBeGreaterThanOrEqual(W * 0.65 - 1)
      expect(imgs[2].x).toBeGreaterThanOrEqual(W * 0.65 - 1)
    })
  })

  describe('spotlight', () => {
    it('first image takes top 70% of height', () => {
      const imgs = makeImgs(4)
      computeLayout('spotlight', imgs, W, H)
      expect(imgs[0].y).toBeGreaterThanOrEqual(0)
      expect(imgs[0].y).toBeLessThan(H * 0.1) // starts near top
    })
  })

  describe('hero', () => {
    it('first image starts at y=0', () => {
      const imgs = makeImgs(3)
      computeLayout('hero', imgs, W, H)
      expect(imgs[0].y).toBeGreaterThanOrEqual(0)
      expect(imgs[0].y).toBeLessThan(H * 0.1)
    })

    it('remaining images are positioned in bottom 40%', () => {
      const imgs = makeImgs(3)
      computeLayout('hero', imgs, W, H)
      expect(imgs[1].y).toBeGreaterThanOrEqual(H * 0.6 - 1)
    })
  })

  describe('triptych', () => {
    it('first image is in the center column', () => {
      const imgs = makeImgs(3)
      computeLayout('triptych', imgs, W, H)
      // Center image (index 0) starts at sideWidth = W*0.25
      expect(imgs[0].x).toBeGreaterThanOrEqual(W * 0.25 - 1)
    })

    it('second image is in left column', () => {
      const imgs = makeImgs(3)
      computeLayout('triptych', imgs, W, H)
      expect(imgs[1].x).toBeGreaterThanOrEqual(0)
      expect(imgs[1].x).toBeLessThan(W * 0.25)
    })
  })

  describe('masonry', () => {
    it('places images starting at x=0 for first', () => {
      const imgs = makeImgs(3)
      computeLayout('masonry', imgs, W, H)
      expect(imgs[0].x).toBeGreaterThanOrEqual(0)
    })

    it('distributes images across columns', () => {
      const imgs = makeImgs(6)
      computeLayout('masonry', imgs, W, H)
      const xPositions = imgs.map((img) => img.x)
      const uniqueColumns = new Set(xPositions.map((x) => Math.round(x / (W / 3))))
      expect(uniqueColumns.size).toBeGreaterThan(1)
    })
  })

  describe('edge cases', () => {
    it('does not throw with 0 images', () => {
      expect(() => computeLayout('grid-2x2', [], W, H)).not.toThrow()
    })

    it('does not throw with 1 image for any layout type', () => {
      const layouts = [
        'grid-2x2',
        'grid-3x3',
        'grid-2x3',
        'magazine',
        'spotlight',
        'hero',
        'sidebar',
        'mosaic',
        'diagonal',
        'panorama',
        'focus',
        'triptych',
        'masonry',
      ] as const
      for (const layout of layouts) {
        expect(() => computeLayout(layout, makeImgs(1), W, H)).not.toThrow()
      }
    })

    it('handles many images without throwing', () => {
      expect(() => computeLayout('masonry', makeImgs(20), W, H)).not.toThrow()
      expect(() => computeLayout('mosaic', makeImgs(20), W, H)).not.toThrow()
      expect(() => computeLayout('focus', makeImgs(10), W, H)).not.toThrow()
    })
  })
})

describe('computeLayout – Bildabstände', () => {
  // 16:9-Bilder wie im Screenshot-Fall (801 × 713, Grid 3×3)
  const W = 801
  const H = 713
  const make169 = (n: number) => Array.from({ length: n }, (_, i) => makeImg(`w-${i}`, 1600, 900))

  function edgesGapX(a: CollageImage, b: CollageImage) {
    return b.x - (a.x + a.width)
  }
  function edgesGapY(a: CollageImage, b: CollageImage) {
    return b.y - (a.y + a.height)
  }

  it('setzt im Raster exakt den horizontalen und vertikalen Abstand', () => {
    const imgs = make169(9)
    computeLayout('grid-3x3', imgs, W, H, { x: 10, y: 20 })
    expect(edgesGapX(imgs[0], imgs[1])).toBeCloseTo(10, 5)
    expect(edgesGapX(imgs[1], imgs[2])).toBeCloseTo(10, 5)
    expect(edgesGapY(imgs[0], imgs[3])).toBeCloseTo(20, 5)
    expect(edgesGapY(imgs[3], imgs[6])).toBeCloseTo(20, 5)
  })

  it('zentriert den Bildblock in der Leinwand', () => {
    const imgs = make169(9)
    computeLayout('grid-3x3', imgs, W, H, { x: 10, y: 20 })
    const left = imgs[0].x
    const right = W - (imgs[2].x + imgs[2].width)
    const top = imgs[0].y
    const bottom = H - (imgs[6].y + imgs[6].height)
    expect(left).toBeCloseTo(right, 5)
    expect(top).toBeCloseTo(bottom, 5)
  })

  it('ändert die Bildgröße nicht, solange der vertikale Abstand passt', () => {
    const a = make169(9)
    const b = make169(9)
    computeLayout('grid-3x3', a, W, H, { x: 10, y: 10 })
    computeLayout('grid-3x3', b, W, H, { x: 10, y: 60 })
    expect(b[0].width).toBeCloseTo(a[0].width, 5)
    expect(b[0].height).toBeCloseTo(a[0].height, 5)
    expect(edgesGapY(b[0], b[3])).toBeCloseTo(60, 5)
  })

  it('verkleinert die Bilder bei großem Abstand statt die Leinwand zu verlassen', () => {
    const imgs = make169(9)
    computeLayout('grid-3x3', imgs, W, H, { x: 200, y: 200 })
    for (const img of imgs) {
      expect(img.x).toBeGreaterThanOrEqual(0)
      expect(img.y).toBeGreaterThanOrEqual(0)
      expect(img.x + img.width).toBeLessThanOrEqual(W + 1e-6)
      expect(img.y + img.height).toBeLessThanOrEqual(H + 1e-6)
      expect(img.width / img.height).toBeCloseTo(16 / 9, 5)
    }
    expect(edgesGapX(imgs[0], imgs[1])).toBeCloseTo(200, 5)
  })

  it('begrenzt unmögliche Abstände, sodass Bilder sichtbar bleiben', () => {
    const imgs = make169(4)
    computeLayout('grid-2x2', imgs, 100, 100, { x: 5000, y: 5000 })
    for (const img of imgs) {
      expect(img.width).toBeGreaterThan(0)
      expect(img.x + img.width).toBeLessThanOrEqual(100 + 1e-6)
      expect(img.y + img.height).toBeLessThanOrEqual(100 + 1e-6)
    }
  })

  it('behandelt ungültige Abstände wie den Standard', () => {
    const a = make169(4)
    const b = make169(4)
    computeLayout('grid-2x2', a, W, H)
    computeLayout('grid-2x2', b, W, H, { x: Number.NaN, y: -5 })
    expect(b[0].x).toBeCloseTo(a[0].x, 5)
    expect(edgesGapY(b[0], b[2])).toBeCloseTo(0, 5)
  })

  it('hält gemischte Formate in Spalten und Zeilen mit Abstand auseinander', () => {
    const imgs = [
      makeImg('p', 900, 1600),
      makeImg('l', 1600, 900),
      makeImg('l2', 1600, 900),
      makeImg('p2', 900, 1600),
    ]
    computeLayout('grid-2x2', imgs, 800, 800, { x: 30, y: 40 })
    // Spaltengrenze: rechte Kante Spalte 0 + 30 = linke Kante Spalte 1
    const col0Right = Math.max(imgs[0].x + imgs[0].width, imgs[2].x + imgs[2].width)
    const col1Left = Math.min(imgs[1].x, imgs[3].x)
    expect(col1Left - col0Right).toBeGreaterThanOrEqual(30 - 1e-6)
    const row0Bottom = Math.max(imgs[0].y + imgs[0].height, imgs[1].y + imgs[1].height)
    const row1Top = Math.min(imgs[2].y, imgs[3].y)
    expect(row1Top - row0Bottom).toBeGreaterThanOrEqual(40 - 1e-6)
  })

  it.each([
    'magazine',
    'spotlight',
    'hero',
    'sidebar',
    'mosaic',
    'panorama',
    'triptych',
    'masonry',
  ] as const)('%s: Standardabstand entspricht dem bisherigen 5-px-Zellrand', (layout) => {
    const a = make169(6)
    const b = make169(6)
    computeLayout(layout, a, 800, 600)
    computeLayout(layout, b, 800, 600, { x: 10, y: 10 })
    expect(b.map((i) => [i.x, i.y, i.width, i.height])).toEqual(
      a.map((i) => [i.x, i.y, i.width, i.height])
    )
    for (const img of b) {
      expect(img.x + img.width).toBeLessThanOrEqual(800 + 1e-6)
      expect(img.y + img.height).toBeLessThanOrEqual(600 + 1e-6)
    }
  })
})
