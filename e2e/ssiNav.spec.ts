import { expect, test, type Page } from '@playwright/test'
import { prepare } from './helpers'

/**
 * Nachbau der globalen KodiniTools-Navigation (SSI-Partial), wie sie der Server
 * an Stelle des Include-Kommentars einsetzt. Lokal und auf CI fehlt das Partial,
 * deshalb wird es hier in das ausgelieferte HTML eingesetzt. Wie das echte
 * Partial markiert das Skript die Sprache aus localStorage, bevor die App startet.
 */
const NAV = `
<nav class="global-nav sticky" aria-label="Hauptnavigation">
  <div class="global-nav-lang-switcher" role="group" aria-label="Sprache wählen">
    <button class="global-nav-lang-btn" data-lang="de" type="button">DE</button>
    <button class="global-nav-lang-btn" data-lang="en" type="button">EN</button>
  </div>
</nav>
<script>
  ;(function () {
    var lang = localStorage.getItem('locale') || 'de'
    document.querySelectorAll('.global-nav-lang-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === lang)
    })
  })()
</script>`

async function withGlobalNav(page: Page) {
  await page.route(/\/collagemaker\/[^.]*$/, async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback()
    const response = await route.fetch()
    const html = (await response.text()).replace(
      '<!--#include virtual="/partials/nav.html" -->',
      NAV
    )
    await route.fulfill({ response, body: html })
  })
}

// Hellgold (--btn-gold-2): hell #ecd6ae mit weisser Schrift, dunkel #e3c798 mit #2a1a04
const GOLD = { light: 'rgb(236, 214, 174)', dark: 'rgb(227, 199, 152)' } as const
const TEXT = { light: 'rgb(255, 255, 255)', dark: 'rgb(42, 26, 4)' } as const

for (const theme of ['light', 'dark'] as const) {
  for (const path of ['./', './editor'] as const) {
    test(`Globale Navigation ${path} · ${theme}: aktive Sprache hellgold`, async ({ page }) => {
      await withGlobalNav(page)
      await prepare(page, 'de', theme)
      await page.goto(path)
      // Der nachgebaute Umschalter liegt oben links, wo die Maus startet (Hover).
      await page.mouse.move(600, 600)

      const switcher = page.getByRole('group', { name: 'Sprache wählen' })
      const de = switcher.getByRole('button', { name: 'DE' })
      const en = switcher.getByRole('button', { name: 'EN' })
      await expect(de).toHaveClass(/active/)
      await expect(de).toHaveCSS('background-color', GOLD[theme])
      await expect(de).toHaveCSS('color', TEXT[theme])
      await expect(en).not.toHaveClass(/active/)
      await expect(en).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    })
  }
}

test('Globale Navigation: ?lang=en markiert EN, obwohl DE gespeichert ist', async ({ page }) => {
  await withGlobalNav(page)
  await prepare(page, 'de')
  await page.goto('./?lang=en')
  await page.mouse.move(600, 600)

  const switcher = page.getByRole('group', { name: 'Sprache wählen' })
  await expect(switcher.getByRole('button', { name: 'EN' })).toHaveClass(/active/)
  await expect(switcher.getByRole('button', { name: 'EN' })).toHaveCSS(
    'background-color',
    GOLD.light
  )
  await expect(switcher.getByRole('button', { name: 'DE' })).not.toHaveClass(/active/)
})

/** Navigation mit geöffnetem Dropdown wie im echten Partial (Nav z 100, Menü z 200). */
const NAV_DROPDOWN = `
<nav class="global-nav sticky" aria-label="Hauptnavigation" style="position: sticky; top: 0; z-index: 100; height: 70px; background: #fff">
  <div class="global-nav-dropdown" style="position: relative; margin-left: 700px; width: 280px">
    <button type="button">Bildtools</button>
    <div class="global-nav-dropdown-menu" style="position: absolute; top: 60px; left: 0; width: 280px; height: 300px; z-index: 200; background: #fff">
      <a class="global-nav-dropdown-item" href="#" style="display: block; height: 300px">Bildkonverter</a>
    </div>
  </div>
</nav>`

for (const path of ['./', './editor', './faq', './blog'] as const) {
  test(`Globale Navigation ${path}: Dropdown liegt über dem Collage-Kopf`, async ({ page }) => {
    await page.route(/\/collagemaker\/[^.]*$/, async (route) => {
      if (route.request().resourceType() !== 'document') return route.fallback()
      const response = await route.fetch()
      const html = (await response.text()).replace(
        '<!--#include virtual="/partials/nav.html" -->',
        NAV_DROPDOWN
      )
      await route.fulfill({ response, body: html })
    })
    await prepare(page, 'de')
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(path)
    const header = page.locator('.collage-site-header').first()
    await expect(header).toBeVisible()

    const box = (await header.boundingBox())!
    const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.className ?? '', [
      800,
      box.y + box.height / 2,
    ] as const)
    expect(hit).toContain('global-nav-dropdown-item')
  })
}
