import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { i18n } from '@/i18n'
import LandingPage from '@/pages/LandingPage.vue'

async function mountLanding() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: LandingPage },
      { path: '/:rest(.*)', component: { template: '<div />' } },
    ],
  })
  await router.push('/')
  await router.isReady()
  return mount(LandingPage, { global: { plugins: [createPinia(), router, i18n] } })
}

describe('LandingPage (Design-Umbau Etappe 1)', () => {
  it('zeigt die Collage mit sechs WebP-Bildern und einem Alternativtext', async () => {
    const wrapper = await mountLanding()
    const images = wrapper.findAll('.collage-hero-tiles img')
    expect(images).toHaveLength(6)
    for (const img of images) expect(img.attributes('src')).toMatch(/\.webp$/)
    expect(wrapper.find('.collage-hero-art').attributes('role')).toBe('img')
    expect(wrapper.find('.collage-hero-art').attributes('aria-label')).toBeTruthy()
  })

  it('setzt das Demovideo unter die Einstiegskarten', async () => {
    const wrapper = await mountLanding()
    const html = wrapper.html()
    const cards = html.indexOf('collage-feature-cards')
    const demo = html.indexOf('collage-demo')
    expect(cards).toBeGreaterThan(-1)
    expect(demo).toBeGreaterThan(cards)
    expect(wrapper.find('.collage-hero video').exists()).toBe(false)
    expect(wrapper.find('.collage-demo video').attributes('src')).toBe('/videos/collage-maker.webm')
  })

  it('teilt den Titel in Gold- und Blauteil, ohne den Text zu ändern', async () => {
    const wrapper = await mountLanding()
    const h1 = wrapper.find('.collage-hero h1')
    expect(h1.find('.collage-hero-title-lead').text()).toBe('Fotocollage erstellen –')
    expect(h1.find('.collage-hero-title-accent').text()).toBe(
      'direkt im Browser, kostenlos und ohne Anmeldung'
    )
    expect(h1.text().replace(/\s+/g, ' ')).toBe(i18n.global.t('landing.hero.title'))
  })

  it('führt mit dem Hauptbutton in den Editor', async () => {
    const wrapper = await mountLanding()
    expect(wrapper.find('.collage-hero a.ui-button--primary').attributes('href')).toBe('/editor')
  })

  it('verspricht keinen Upload: Schritt 1 heißt „Bilder auswählen“', async () => {
    const wrapper = await mountLanding()
    const text = wrapper.text()
    expect(text).toContain('Bilder auswählen')
    expect(text).not.toContain('Bilder hochladen')
  })

  it('nennt das Werkzeug auf der deutschen Seite einheitlich „Fotocollage“', async () => {
    const wrapper = await mountLanding()
    expect(wrapper.find('.collage-header-title').text()).toBe('Fotocollage')
    expect(wrapper.text()).not.toContain('Collage Maker')
    expect(wrapper.text()).not.toMatch(/\s-\s/)
  })

  it('zeigt fünf FAQ-Einträge und verlinkt die FAQ-Seite', async () => {
    const wrapper = await mountLanding()
    const faq = wrapper.find('.collage-landing-faq')
    expect(faq.findAll('details')).toHaveLength(5)
    expect(faq.findAll('summary').map((s) => s.text())).toContain(
      'Werden meine Fotos auf einen Server hochgeladen?'
    )
    expect(faq.find('a.collage-landing-link').attributes('href')).toBe('/faq')
  })

  it('verlinkt drei passende KodiniTools vor dem Abschlussblock', async () => {
    const wrapper = await mountLanding()
    const links = wrapper.findAll('.collage-related-tools a').map((a) => a.attributes('href'))
    expect(links).toEqual([
      'https://kodinitools.com/bilderseriebearbeiten/',
      'https://kodinitools.com/bildkonverter/',
      'https://kodinitools.com/kodini-color-extractor/',
    ])
    const html = wrapper.html()
    expect(html.indexOf('collage-related-tools')).toBeGreaterThan(
      html.indexOf('collage-landing-faq')
    )
  })
})
