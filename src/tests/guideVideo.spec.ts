import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { i18n } from '@/i18n'
import GuidePage from '@/pages/GuidePage.vue'

async function mountGuide() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/blog', component: GuidePage },
      { path: '/:rest(.*)', component: { template: '<div />' } },
    ],
  })
  await router.push('/blog')
  await router.isReady()
  return mount(GuidePage, { global: { plugins: [createPinia(), router, i18n] } })
}

describe('GuidePage: YouTube-Video', () => {
  it('bettet das Video ohne Cookies zwischen Inhaltsverzeichnis und erstem Kapitel ein', async () => {
    const wrapper = await mountGuide()
    const iframe = wrapper.get('.guide-video iframe')
    expect(iframe.attributes('src')).toBe('https://www.youtube-nocookie.com/embed/xKDnjQCnBz0')
    expect(iframe.attributes('title')).toBeTruthy()
    expect(iframe.attributes()).toHaveProperty('credentialless')
    expect(iframe.attributes()).toHaveProperty('allowfullscreen')
    const html = wrapper.html()
    expect(html.indexOf('guide-video')).toBeGreaterThan(html.indexOf('<ol'))
    expect(html.indexOf('guide-video')).toBeLessThan(html.indexOf('id="upload"'))
  })
})
