import { expect, test } from '@playwright/test'
import { collectPageErrors, imageFile, prepare, uploadImages } from './helpers'

test.describe('Editor (Smoke)', () => {
  let errors: string[] = []

  test.beforeEach(async ({ page }) => {
    errors = collectPageErrors(page)
    await prepare(page, 'de')
    await page.goto('./editor')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bilder-Collage-Macher')
  })

  test.afterEach(() => {
    expect(errors).toEqual([])
  })

  test('Bilder hochladen legt sie auf die Leinwand', async ({ page }) => {
    await uploadImages(page, [imageFile('a.png'), imageFile('b.png', 30, 40)])

    await expect(page.getByText('Bilder auf Canvas (2)')).toBeVisible()
    await expect(page.getByRole('img', { name: 'Bild 1' })).toBeVisible()
    await expect(page.getByRole('img', { name: 'Bild 2' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Rückgängig (Ctrl+Z)' })).toBeEnabled()
  })

  test('Bilderliste: Auswahl, Vorschau und Löschen mit Rückfrage', async ({ page }) => {
    await uploadImages(page, [imageFile('a.png'), imageFile('b.png', 30, 40)])
    await page.getByRole('button', { name: 'Bilder', exact: true }).click()

    const item = page.getByRole('button', { name: /: a\.png$/ })
    await expect(item).toBeVisible()
    await item.click()
    await expect(page.getByText('1 Bild(er) ausgewählt')).toBeVisible()

    await item.dblclick()
    const preview = page.locator('#modal-portal').getByRole('heading', { name: 'Bildvorschau' })
    await expect(preview).toBeVisible()
    await page
      .locator('#modal-portal > div')
      .filter({ has: page.getByRole('heading', { name: 'Bildvorschau' }) })
      .getByRole('button', { name: 'Schließen' })
      .click()
    await expect(preview).toBeHidden()

    await item.getByRole('button', { name: 'Entfernen' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'Löschen' }).click()
    await expect(page.getByRole('button', { name: /: a\.png$/ })).toHaveCount(0)
    await expect(page.getByRole('button', { name: /: b\.png$/ })).toBeVisible()
  })

  test('Layout wechseln markiert das gewählte Layout', async ({ page }) => {
    await page
      .getByRole('navigation', { name: 'Werkzeuge' })
      .getByRole('button', { name: 'Layout' })
      .click()
    const layouts = page.getByRole('group', { name: 'Layout' })
    await expect(layouts.getByRole('button', { name: 'Grid 3×3' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )

    await layouts.getByRole('button', { name: 'Grid 2×2' }).click()

    await expect(layouts.getByRole('button', { name: 'Grid 2×2' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    await expect(layouts.getByRole('button', { name: 'Grid 3×3' })).toHaveAttribute(
      'aria-pressed',
      'false'
    )
  })

  test('Leinwandbreite über Zahlenfeld und Regler', async ({ page }) => {
    const panel = page.getByRole('region', { name: 'Canvas-Größe' })
    const slider = panel.getByRole('slider', { name: 'Breite' })
    await expect(slider).toHaveValue('700')

    await slider.fill('900')
    await expect(panel.getByText('Breite: 900px')).toBeVisible()

    const spinner = panel.getByRole('spinbutton', { name: /^Breite/ })
    await spinner.fill('800')
    await expect(slider).toHaveValue('800')
  })

  test('Zoom-Regler arbeitet in Prozent (SliderField)', async ({ page }) => {
    const zoom = page.getByRole('slider', { name: 'Zoom' })
    await expect(zoom).toHaveValue('100')
    await page.getByRole('spinbutton', { name: 'Zoom (Wert)' }).fill('150')
    await expect(page.getByText('Zoom: 150%')).toBeVisible()
    await expect(zoom).toHaveValue('150')
    await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click()
    await expect(page.getByText('Zoom: 100%')).toBeVisible()
  })

  test('Bühne passt sich der Leinwand an, die Leinwand bleibt gleich gross', async ({ page }) => {
    const stage = page.locator('.collage-workspace-stage')
    const canvas = stage.locator('canvas[data-collage-canvas]')
    const maxHeight = await stage.evaluate((el) => parseFloat(getComputedStyle(el).maxHeight))
    const box = async () => (await canvas.boundingBox())!

    // Querformat: Bühne = eingepasste Leinwand + 56 px oben und unten (+ 2 px Rahmen)
    const panel = page.getByRole('region', { name: 'Canvas-Größe' })
    await panel.getByRole('spinbutton', { name: /^Breite/ }).fill('1307')
    await panel.getByRole('spinbutton', { name: /^Höhe/ }).fill('772')
    await expect(panel.getByText('Höhe: 772px')).toBeVisible()
    // Die Bühne animiert ihre Höhe (transition): warten, bis sie anliegt
    const gap = async () => (await stage.boundingBox())!.height - (await box()).height
    const settledGap = async () => {
      const a = await gap()
      await page.waitForTimeout(150)
      const b = await gap()
      return Math.abs(a - b) < 0.5 ? Math.round(b) : -1
    }
    await expect.poll(settledGap).toBeGreaterThanOrEqual(111)
    expect(await gap()).toBeLessThanOrEqual(116)
    const fitted = await box()
    expect((await stage.boundingBox())!.height).toBeLessThan(maxHeight)

    // Zoom über 100 %: volle Höhe zum Verschieben; zurück auf 100 %: gleiche Leinwandgröße
    await page.getByRole('spinbutton', { name: 'Zoom (Wert)' }).fill('150')
    await expect.poll(async () => (await stage.boundingBox())!.height).toBeCloseTo(maxHeight, 0)
    await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click()
    await expect.poll(async () => (await box()).height).toBeCloseTo(fitted.height, 0)
    expect((await box()).width).toBeCloseTo(fitted.width, 0)
  })

  test('Hintergrundfarbe über ColorField (HSL-Regler und Hex-Feld)', async ({ page }) => {
    const swatch = page.getByRole('button', { name: /^Hintergrund #/ })
    await expect(swatch).toHaveAttribute('aria-expanded', 'false')
    await swatch.click()

    const panel = page.getByRole('dialog', { name: 'Hintergrund' })
    await expect(panel.getByRole('slider')).toHaveCount(3)
    const hex = panel.locator('input.color-field__hex')
    await hex.fill('#ff8800')
    await hex.press('Enter')
    await expect(page.getByPlaceholder('#ffffff')).toHaveValue('#ff8800')

    await page.keyboard.press('Escape')
    await expect(panel).toBeHidden()
    await expect(swatch).toHaveAccessibleName('Hintergrund #ff8800')
  })

  test('Schalter (UiSwitch) für Raster, Seitenverhältnis und Originalauflösung', async ({
    page,
  }) => {
    const grid = page.getByRole('switch', { name: 'Raster anzeigen' })
    await expect(grid).toHaveAttribute('aria-checked', 'false')
    await grid.click()
    await expect(grid).toHaveAttribute('aria-checked', 'true')
    await expect(page.getByText(/^Rastergröße/)).toBeVisible()

    const keepAspect = page.getByRole('switch', { name: 'Seitenverhältnis beibehalten' })
    await keepAspect.click()
    await expect(keepAspect).toHaveAttribute('aria-checked', 'true')

    const keepOriginal = page.getByRole('switch', { name: 'Originalauflösung beibehalten' })
    await expect(keepOriginal).toHaveAttribute('aria-checked', 'false')
    await page.getByText('Originalauflösung beibehalten').click()
    await expect(keepOriginal).toHaveAttribute('aria-checked', 'true')
  })

  test('Text: X/Y-Position per Spinner setzen und mit Rückgängig zurücksetzen', async ({
    page,
  }) => {
    await page.getByRole('radio', { name: 'Text' }).click()
    await page.getByRole('button', { name: 'Text hinzufügen' }).click()

    // Rückgängig: reiner Symbol-Knopf neben dem Spinner, erst nach einer Änderung sichtbar
    const undo = page.getByRole('button', { name: 'Rückgängig', exact: true })
    await expect(undo).toHaveCount(0)
    const startY = await page.getByText(/^Y-Position: /).textContent()

    const ySpinner = page.locator('input[inputmode=decimal][aria-label^="Y-Position"]')
    await ySpinner.fill('200')
    await ySpinner.press('Enter')
    await expect(page.getByText('Y-Position: 200px')).toBeVisible()
    await expect(undo).toHaveCount(1)
    await expect(undo).toHaveText('')

    await undo.click()
    await expect(page.getByText(/^Y-Position: /)).toHaveText(startY!)
    await expect(undo).toHaveCount(0)
  })

  test('Text: Deckkraft per Spinner setzen und zurücksetzen', async ({ page }) => {
    await page.getByRole('radio', { name: 'Text' }).click()
    await page.getByRole('button', { name: 'Text hinzufügen' }).click()
    await expect(page.getByText('Deckkraft: 100%')).toBeVisible()

    const spinner = page.locator('input[inputmode=decimal][aria-label^="Deckkraft"]')
    await spinner.fill('40')
    await spinner.press('Enter')
    await expect(page.getByText('Deckkraft: 40%')).toBeVisible()

    await page.getByRole('button', { name: 'Zurücksetzen', exact: true }).last().click()
    await expect(page.getByText('Deckkraft: 100%')).toBeVisible()
  })

  test('Text: hinzufügen, Inhalt ändern, Schatten schalten und löschen', async ({ page }) => {
    await page.getByRole('radio', { name: 'Text' }).click()
    await page.getByRole('button', { name: 'Text hinzufügen' }).click()

    const content = page.getByLabel('Textinhalt')
    await expect(content).toBeVisible()
    await content.fill('Hallo Collage')
    await expect(content).toHaveValue('Hallo Collage')

    const shadow = page.getByRole('switch', { name: 'Textschatten' })
    await expect(shadow).toHaveAttribute('aria-checked', 'false')
    await shadow.click()
    await expect(shadow).toHaveAttribute('aria-checked', 'true')
    await expect(page.getByText(/^Schatten X/)).toBeVisible()

    await page.getByRole('button', { name: 'Text löschen' }).click()
    await expect(page.getByText('Keine Texte hinzugefügt')).toBeVisible()
  })

  test('Export: Vorschau öffnet und Herunterladen liefert eine PNG-Datei', async ({ page }) => {
    await uploadImages(page, [imageFile('a.png')])
    await expect(page.getByText('Bilder auf Canvas (1)')).toBeVisible()

    await page.getByRole('radio', { name: 'Export' }).click()
    const exportPanel = page.getByRole('region', { name: 'Exportieren' })
    await expect(exportPanel.getByRole('combobox', { name: 'Format' })).toHaveValue(/png/i)

    await exportPanel.getByRole('button', { name: 'Vorschau' }).click()
    const previewTitle = page.getByRole('heading', { name: 'Vorschau der Collage' })
    await expect(previewTitle).toBeVisible()
    await expect(page.getByRole('img', { name: 'Vorschau der fertigen Collage' })).toBeVisible()
    // Die breite Vorschau ist (noch) kein UiDialog: per Überschrift eingrenzen.
    const preview = page.locator('#modal-portal > div').filter({ has: previewTitle })
    await preview.getByRole('button', { name: 'Schließen' }).first().click()
    await expect(previewTitle).toBeHidden()

    await exportPanel.getByRole('button', { name: 'Herunterladen' }).click()
    const dialog = page.getByRole('dialog', { name: 'Dateiname festlegen' })
    await expect(dialog).toBeVisible()
    await dialog.getByLabel('Dateiname').fill('meine-collage')

    const downloadPromise = page.waitForEvent('download')
    await dialog.getByRole('button', { name: 'Speichern', exact: true }).click()
    const download = await downloadPromise
    expect(download.suggestedFilename()).toBe('meine-collage.png')
    await expect(dialog).toBeHidden()
  })

  test('Export: PDF lädt jsPDF nach und liefert eine PDF-Datei', async ({ page }) => {
    await uploadImages(page, [imageFile('a.png')])
    await expect(page.getByText('Bilder auf Canvas (1)')).toBeVisible()

    await page.getByRole('radio', { name: 'Export' }).click()
    const exportPanel = page.getByRole('region', { name: 'Exportieren' })
    await exportPanel.getByRole('combobox', { name: 'Format' }).selectOption('pdf')

    await exportPanel.getByRole('button', { name: 'Herunterladen' }).click()
    const dialog = page.getByRole('dialog', { name: 'Dateiname festlegen' })
    await dialog.getByLabel('Dateiname').fill('meine-collage')

    const downloadPromise = page.waitForEvent('download')
    await dialog.getByRole('button', { name: 'Speichern', exact: true }).click()
    const download = await downloadPromise
    expect(download.suggestedFilename()).toBe('meine-collage.pdf')
    const stream = await download.createReadStream()
    const head = await new Promise<string>((resolve) =>
      stream.once('data', (chunk: Buffer) => resolve(chunk.subarray(0, 5).toString()))
    )
    expect(head).toBe('%PDF-')
  })

  test('Tastenkürzel-Dialog öffnet und schließt mit Escape', async ({ page }) => {
    await page.getByRole('button', { name: 'Tastaturkurzbefehle' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test('Konsolen-Look: Hauptbuttons hellgold, Regler mit Füllstand, Dialog übernimmt die Knöpfe', async ({
    page,
  }) => {
    // Helles Theme (Standard): Hellgold-Verlauf, weisse Schrift mit 1-px-Kontur #2a1a04
    // und Rahmen #7a5218 (design-system/gold-buttons.css, Werte wie Kodinitools-Home #568).
    const KNOB = /linear-gradient\(rgb\(247, 232, 201\) 0%, rgb\(236, 214, 174\) 45%/
    const WHITE = 'rgb(255, 255, 255)'
    const CONTOUR = /rgb\(42, 26, 4\) 1px 0px 0px/

    const pick = page.getByRole('button', { name: 'Bilder auswählen' })
    await expect(pick).toHaveCSS('background-image', KNOB)
    await expect(pick).toHaveCSS('color', WHITE)
    await expect(pick).toHaveCSS('text-shadow', CONTOUR)
    await expect(pick).toHaveCSS('border-top-color', 'rgb(122, 82, 24)')

    const slider = page
      .getByRole('region', { name: 'Canvas-Größe' })
      .getByRole('slider', { name: 'Breite' })
    await expect(slider).toHaveCSS('height', '8px')
    await expect(slider).toHaveAttribute('style', /--slider-fill-end: \d/)

    await page.getByRole('button', { name: 'Als Vorlage speichern' }).first().click()
    const save = page
      .locator('#modal-portal')
      .getByRole('button', { name: 'Speichern', exact: true })
    await expect(save).toHaveCSS('background-image', KNOB)
    await expect(save).toHaveCSS('color', WHITE)
  })

  test('Dunkles Theme: Hauptbuttons hellgold mit dunkler Schrift ohne Kontur', async ({ page }) => {
    // läuft nach dem Init-Skript aus beforeEach und überschreibt dessen helles Theme
    await page.addInitScript(() => localStorage.setItem('theme', 'dark'))
    await page.reload()
    const pick = page.getByRole('button', { name: 'Bilder auswählen' })
    await expect(pick).toHaveCSS(
      'background-image',
      /linear-gradient\(rgb\(241, 222, 186\) 0%, rgb\(227, 199, 152\) 45%/
    )
    await expect(pick).toHaveCSS('color', 'rgb(42, 26, 4)')
    await expect(pick).toHaveCSS('text-shadow', 'none')
    expect((await pick.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  })

  test('Editor nutzt den Seitenverlauf und durchgehend Schriftgewicht 400, auch im Dialog', async ({
    page,
  }) => {
    await expect(page.locator('.collage-editor')).toHaveCSS('background-image', /radial-gradient/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('font-weight', '400')
    await expect(page.getByRole('button', { name: 'Bilder auswählen' })).toHaveCSS(
      'font-weight',
      '400'
    )

    await page.getByRole('button', { name: 'Als Vorlage speichern' }).first().click()
    const dialog = page.locator('#modal-portal')
    await expect(dialog.getByRole('heading', { name: 'Als Vorlage speichern' })).toHaveCSS(
      'font-weight',
      '400'
    )
    await expect(dialog.getByRole('button', { name: 'Speichern', exact: true })).toHaveCSS(
      'font-weight',
      '400'
    )
  })

  test('Arbeitsbereich zeigt Pixelmaße, Display-Raster und die Bildleiste unter der Leinwand', async ({
    page,
  }) => {
    const workspace = page.getByRole('region', { name: 'Leinwand', exact: true })
    await expect(workspace.getByText('700 × 740 px')).toBeVisible()

    const stage = workspace.locator('.collage-workspace-stage')
    await expect(stage).toHaveCSS('background-image', /repeating-linear-gradient/)
    // Das Raster liegt nur auf dem Container, nie auf dem exportierten <canvas>.
    await expect(stage.locator('canvas[data-collage-canvas]')).toHaveCSS('background-image', 'none')

    await uploadImages(page, [imageFile('a.png')])
    const bar = workspace.locator('.collage-thumbnail-bar')
    await expect(bar).toBeVisible()
    const order = await workspace.evaluate((el) =>
      Array.from(el.children, (child) => child.className.split(' ')[0])
    )
    expect(order).toEqual([
      'collage-workspace-header',
      'collage-workspace-stage',
      'collage-thumbnail-bar',
    ])

    const width = page
      .getByRole('region', { name: 'Canvas-Größe' })
      .getByRole('slider', { name: 'Breite' })
    await width.fill('900')
    await expect(workspace.getByText('900 × 740 px')).toBeVisible()
  })
})

test('Etappe 4: Entfernen-Symbol der Bildleiste ist auf Touchgeräten dauerhaft sichtbar', async ({
  browser,
}) => {
  const context = await browser.newContext({
    baseURL: test.info().project.use.baseURL,
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  const page = await context.newPage()
  await prepare(page, 'de')
  await page.goto('./editor')
  await page
    .getByRole('navigation', { name: 'Werkzeuge' })
    .getByRole('button', { name: 'Bilder hochladen' })
    .click()
  await uploadImages(page, [imageFile('a.png')])

  const remove = page.locator('.collage-thumbnail-remove').first()
  await expect(remove).toBeVisible()
  await expect(remove).toHaveCSS('opacity', '1')
  await expect(remove).toHaveAttribute('aria-label', 'Bild entfernen')
  await context.close()
})

test('Editor bleibt beim Wechsel zwischen Desktop und Mobil innerhalb des Viewports', async ({
  page,
}) => {
  await prepare(page, 'de', 'dark')
  await page.setViewportSize({ width: 1440, height: 844 })
  await page.goto('./editor')
  await expect(page.locator('.collage-inspector-tabs')).toBeVisible()

  for (const width of [1024, 390, 320, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    const layout = await page.evaluate(async () => {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
      return { page: document.documentElement.scrollWidth, viewport: window.innerWidth }
    })
    expect(layout.page, `Seitenbreite bei ${width} px`).toBeLessThanOrEqual(layout.viewport)
  }
})
