import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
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
  it('zeigt im Einstieg das stumme Video in Schleife mit Poster und Beschreibung', async () => {
    const wrapper = await mountLanding()
    const video = wrapper.find('.collage-hero video')
    expect(video.attributes('src')).toMatch(/hero-de.*\.mp4$/)
    expect(video.attributes('poster')).toMatch(/hero-de-poster.*\.webp$/)
    expect(video.attributes()).toHaveProperty('loop')
    expect(video.attributes()).toHaveProperty('autoplay')
    expect((video.element as HTMLVideoElement).muted).toBe(true)
    expect(video.attributes('aria-label')).toBeTruthy()
    expect(wrapper.findAll('video')).toHaveLength(1)
  })

  it('wechselt mit der Sprache zum englischen Video', async () => {
    const wrapper = await mountLanding()
    i18n.global.locale.value = 'en'
    await nextTick()
    expect(wrapper.find('.collage-hero video').attributes('src')).toMatch(/hero-en.*\.mp4$/)
    i18n.global.locale.value = 'de'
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
