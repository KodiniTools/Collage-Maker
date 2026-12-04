import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import { resolve } from 'path'
import { escapeHtml, GUIDE_H1, localizeIndexHtml, pageH1, STATIC_SUBPAGES } from '@/config/seoHtml'
import de from '@/i18n/de'
import en from '@/i18n/en'

const indexHtml = readFileSync(resolve(__dirname, '../../index.html'), 'utf8')

const english = () =>
  localizeIndexHtml(indexHtml, {
    locale: 'en',
    title: en.seo.landing.title,
    description: en.seo.landing.description,
    h1: pageH1(en, 'landing', 'en'),
  })

function metaContent(html: string, attr: 'name' | 'property', key: string): string | undefined {
  const re = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="([^"]*)"`)
  return html.match(re)?.[1]
}

describe('localizeIndexHtml (index.en.html)', () => {
  it('setzt html lang, Titel, Description und Canonical auf Englisch', () => {
    const html = english()
    expect(html).toContain('<html lang="en">')
    expect(html).toContain(`<title>${escapeHtml(en.seo.landing.title)}</title>`)
    expect(metaContent(html, 'name', 'description')).toBe(escapeHtml(en.seo.landing.description))
    expect(html).toContain(
      '<link rel="canonical" href="https://kodinitools.com/collagemaker/?lang=en" />'
    )
  })

  it('setzt Open Graph und Twitter wie useSeo() zur Laufzeit', () => {
    const html = english()
    const title = escapeHtml(en.seo.landing.title)
    const description = escapeHtml(en.seo.landing.description)
    expect(metaContent(html, 'property', 'og:title')).toBe(title)
    expect(metaContent(html, 'property', 'og:description')).toBe(description)
    expect(metaContent(html, 'property', 'og:url')).toBe(
      'https://kodinitools.com/collagemaker/?lang=en'
    )
    expect(metaContent(html, 'property', 'og:locale')).toBe('en_US')
    expect(metaContent(html, 'property', 'og:locale:alternate')).toBe('de_DE')
    expect(metaContent(html, 'name', 'twitter:title')).toBe(title)
    expect(metaContent(html, 'name', 'twitter:description')).toBe(description)
  })

  it('lässt hreflang, Skripte, SSI-Includes und App-Mount unverändert', () => {
    const html = english()
    for (const line of [
      '<link rel="alternate" hreflang="de" href="https://kodinitools.com/collagemaker/" />',
      '<link rel="alternate" hreflang="en" href="https://kodinitools.com/collagemaker/?lang=en" />',
      '<link rel="alternate" hreflang="x-default" href="https://kodinitools.com/collagemaker/" />',
      '<!--#include virtual="/partials/nav.html" -->',
      '<div id="app"><h1>Photo Collage Maker – Free Online</h1></div>',
      '<script type="module" src="/src/main.ts"></script>',
    ]) {
      expect(html).toContain(line)
    }
    // Nur Head-Tags ändern sich: Zeilenzahl bleibt gleich.
    expect(html.split('\n').length).toBe(indexHtml.split('\n').length)
  })

  it('verändert die deutsche Quelle nicht', () => {
    const before = indexHtml
    english()
    expect(indexHtml).toBe(before)
  })

  it('escaped Sonderzeichen und behandelt $ nicht als Rückverweis', () => {
    const html = localizeIndexHtml(indexHtml, {
      locale: 'en',
      title: 'A & B <c> "d" $1',
      description: 'x $& y',
    })
    expect(html).toContain('<title>A &amp; B &lt;c&gt; &quot;d&quot; $1</title>')
    expect(metaContent(html, 'name', 'description')).toBe('x $&amp; y')
  })

  it('wirft, wenn ein erwarteter Tag fehlt (Build soll scheitern)', () => {
    const broken = indexHtml.replace(/<link\s+rel="canonical"[^>]*>/, '')
    expect(() => localizeIndexHtml(broken, { locale: 'en', title: 't', description: 'd' })).toThrow(
      /link canonical/
    )
  })

  it('wirft, wenn ein Tag doppelt vorkommt', () => {
    const doubled = indexHtml.replace('</head>', '<title>x</title></head>')
    expect(() =>
      localizeIndexHtml(doubled, { locale: 'en', title: 't', description: 'd' })
    ).toThrow(/title/)
  })
})

describe('Unterseiten (STATIC_SUBPAGES)', () => {
  it('haben je Sprache eigenen Titel, Canonical und hreflang auf ihren Pfad', async () => {
    const { STATIC_SUBPAGES } = await import('@/config/seoHtml')
    const de = (await import('@/i18n/de')).default
    expect(STATIC_SUBPAGES.map((p) => p.path)).toEqual(['/faq', '/blog', '/artikel'])
    const titles = new Set<string>()
    for (const page of STATIC_SUBPAGES) {
      for (const [locale, dict] of [
        ['de', de],
        ['en', en],
      ] as const) {
        const text = dict.seo[page.seo]
        const html = localizeIndexHtml(indexHtml, {
          locale,
          title: text.title,
          description: text.description,
          path: page.path,
        })
        const url = `https://kodinitools.com/collagemaker${page.path}`
        const canonical = locale === 'en' ? `${url}?lang=en` : url
        expect(html).toContain(`<html lang="${locale}">`)
        expect(html).toContain(`<link rel="canonical" href="${canonical}" />`)
        expect(html).toContain(`hreflang="de" href="${url}"`)
        expect(html).toContain(`hreflang="en" href="${url}?lang=en"`)
        expect(metaContent(html, 'property', 'og:url')).toBe(canonical)
        expect(text.title).not.toBe(dict.seo.landing.title)
        titles.add(text.title)
      }
    }
    expect(titles.size).toBe(STATIC_SUBPAGES.length * 2)
  })
})

describe('H1 im Roh-HTML', () => {
  const h1s = (html: string) => [...html.matchAll(/<h1>([^<]*)<\/h1>/g)].map((m) => m[1])

  it('index.html trägt die deutsche Start-H1 und stimmt mit dem Wörterbuch überein', () => {
    expect(h1s(indexHtml)).toEqual([escapeHtml(pageH1(de, 'landing', 'de'))])
    expect(indexHtml).toContain('<div id="app"><h1>')
  })

  it('jede Sprachvariante hat genau eine passende H1', () => {
    const variants = [
      { locale: 'en' as const, seo: 'landing' as const, dict: en, title: en.seo.landing },
      ...STATIC_SUBPAGES.flatMap((p) =>
        (['de', 'en'] as const).map((locale) => {
          const dict = locale === 'de' ? de : en
          return { locale, seo: p.seo, dict, title: dict.seo[p.seo], path: p.path }
        })
      ),
    ]
    for (const v of variants) {
      const html = localizeIndexHtml(indexHtml, {
        locale: v.locale,
        title: v.title.title,
        description: v.title.description,
        path: 'path' in v ? v.path : undefined,
        h1: pageH1(v.dict, v.seo, v.locale),
      })
      expect(h1s(html), `${v.locale}/${v.seo}`).toEqual([
        escapeHtml(pageH1(v.dict, v.seo, v.locale)),
      ])
    }
  })

  it('H1-Texte entsprechen den Vue-Seiten (Wörterbuch bzw. GuidePage.vue)', () => {
    const guide = readFileSync(resolve(__dirname, '../pages/GuidePage.vue'), 'utf8')
    expect(guide).toContain(`title: '${GUIDE_H1.de}'`)
    expect(guide).toContain(`title: '${GUIDE_H1.en}'`)
    expect(pageH1(de, 'faq', 'de')).toBe(de.faqPage.title)
  })

  it('Container mit fremdem Inhalt oder fehlend bricht ab', () => {
    const input = { locale: 'en', title: 't', description: 'd', h1: 'H' }
    expect(() =>
      localizeIndexHtml(indexHtml.replace('<div id="app">', '<div id="app"><p>x</p>'), input)
    ).toThrow(/app container/)
    expect(() => localizeIndexHtml(indexHtml.replace('id="app"', 'id="x"'), input)).toThrow(
      /app container/
    )
  })

  it('alle Titel halten höchstens 65 Zeichen (escaped)', () => {
    for (const dict of [de, en]) {
      for (const seo of Object.values(dict.seo)) {
        expect(escapeHtml(seo.title).length, seo.title).toBeLessThanOrEqual(65)
      }
    }
  })
})
