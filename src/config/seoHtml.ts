/**
 * Erzeugt aus der gebauten (deutschen) index.html eine Sprachvariante,
 * z. B. dist/index.en.html für Aufrufe mit ?lang=en.
 *
 * Hintergrund: Crawler ohne JavaScript sehen nur das ausgelieferte HTML. Der
 * Server (nginx) liefert bei ?lang=en diese Variante aus; im Browser übernimmt
 * danach wie bisher useSeo() die Tags. Reine String-Funktion ohne DOM- oder
 * Node-Zugriff, damit sie in Vitest und im Vite-Build-Plugin nutzbar ist.
 *
 * Jede Ersetzung muss genau einmal greifen. Fehlt ein Tag oder ist er doppelt,
 * wird geworfen, damit der Build scheitert statt still deutsches HTML unter
 * ?lang=en auszuliefern.
 */
import { buildSeoHead } from './seo'

export interface LocalizedHtmlInput {
  /** Sprachcode für <html lang> und canonical/og:locale, z. B. 'en'. */
  locale: string
  title: string
  description: string
  /** Router-relativer Pfad der Seite, deren Tags gesetzt werden (Default: Startseite). */
  path?: string
  /** Sichtbare H1 im Roh-HTML (ohne JavaScript sichtbar); Vue ersetzt sie beim Start. */
  h1?: string
}

/** Escaping für Attributwerte und Textinhalt in HTML. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function replaceOnce(html: string, pattern: RegExp, replacement: string, label: string): string {
  const flags = pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`
  const matches = html.match(new RegExp(pattern.source, flags))
  const count = matches?.length ?? 0
  if (count !== 1) {
    throw new Error(`localizeIndexHtml: "${label}" ${count}-mal gefunden, erwartet genau 1`)
  }
  // Funktion als Ersatz, damit "$" in Texten nicht als Rückverweis gilt.
  return html.replace(pattern, (_m, before: string, after: string) => {
    return `${before}${replacement}${after}`
  })
}

/** Ersetzt den content-Wert von <meta name|property="key" content="...">. */
function replaceMetaContent(
  html: string,
  attr: 'name' | 'property',
  key: string,
  value: string
): string {
  const pattern = new RegExp(`(<meta\\s+${attr}="${escapeRegExp(key)}"\\s+content=")[^"]*(")`)
  return replaceOnce(html, pattern, escapeHtml(value), `meta ${attr}=${key}`)
}

const APP_CONTAINER = /(<div id="app">)(?:<h1>[^<]*<\/h1>)?(<\/div>)/

/** Schreibt die H1 in den leeren App-Container (Vue-Mount ersetzt den Inhalt). */
export function setAppH1(html: string, h1: string): string {
  return replaceOnce(html, APP_CONTAINER, `<h1>${escapeHtml(h1)}</h1>`, 'app container')
}

/** Minimale Form der i18n-Wörterbücher, soweit die H1 daraus stammt. */
export interface H1Dictionary {
  landing: { hero: { titleLead: string; titleAccent: string } }
  faqPage: { title: string }
  blogPage: { title: string }
}

/** Titel der Anleitung steht in GuidePage.vue (hero), nicht im Wörterbuch. */
export const GUIDE_H1: Record<'de' | 'en', string> = {
  de: 'Der komplette Guide zum Collage-Maker',
  en: 'The Complete Collage Maker Guide',
}

/** H1 je Seite und Sprache – identisch zur sichtbaren H1 der Vue-Seite. */
export function pageH1(
  dict: H1Dictionary,
  seo: 'landing' | 'faq' | 'guide' | 'blog',
  locale: 'de' | 'en'
): string {
  switch (seo) {
    case 'landing':
      return `${dict.landing.hero.titleLead} ${dict.landing.hero.titleAccent}`
    case 'faq':
      return dict.faqPage.title
    case 'blog':
      return dict.blogPage.title
    case 'guide':
      return GUIDE_H1[locale]
  }
}

/**
 * Setzt <html lang>, <title>, description, canonical, Open Graph und Twitter auf
 * die übergebene Sprache und die hreflang-Links auf den Pfad der Seite
 * (für Unterseiten nötig, weil die Vorlage auf die Startseite zeigt).
 */
export function localizeIndexHtml(html: string, input: LocalizedHtmlInput): string {
  const head = buildSeoHead({
    title: input.title,
    description: input.description,
    path: input.path ?? '/',
    locale: input.locale,
  })

  let out = html
  out = replaceOnce(out, /(<html\s+lang=")[^"]*(")/, escapeHtml(input.locale), 'html lang')
  out = replaceOnce(out, /(<title>)[\s\S]*?(<\/title>)/, escapeHtml(head.title), 'title')
  out = replaceMetaContent(out, 'name', 'description', head.description)
  out = replaceOnce(
    out,
    /(<link\s+rel="canonical"\s+href=")[^"]*(")/,
    escapeHtml(head.canonical),
    'link canonical'
  )

  out = replaceMetaContent(out, 'property', 'og:title', head.title)
  out = replaceMetaContent(out, 'property', 'og:description', head.description)
  out = replaceMetaContent(out, 'property', 'og:url', head.url)
  out = replaceMetaContent(out, 'property', 'og:locale', head.ogLocale)
  out = replaceMetaContent(out, 'property', 'og:locale:alternate', head.ogLocaleAlternate)

  out = replaceMetaContent(out, 'name', 'twitter:title', head.title)
  out = replaceMetaContent(out, 'name', 'twitter:description', head.description)

  for (const { hreflang, href } of head.alternates) {
    out = replaceOnce(
      out,
      new RegExp(
        `(<link\\s+rel="alternate"\\s+hreflang="${escapeRegExp(hreflang)}"\\s+href=")[^"]*(")`
      ),
      escapeHtml(href),
      `link hreflang=${hreflang}`
    )
  }

  if (input.h1) out = setAppH1(out, input.h1)

  return out
}

/**
 * Unterseiten mit eigenem statischen Head (Datei in dist/, nginx liefert sie per map aus).
 * `seo` ist der i18n-Schlüssel unter `seo.*`. Der Editor fehlt bewusst: reine App-Seite,
 * Canonical und Sitemap bleiben bei der Startseite.
 */
export const STATIC_SUBPAGES: ReadonlyArray<{
  path: string
  file: string
  seo: 'faq' | 'guide' | 'blog'
}> = [
  { path: '/faq', file: 'faq', seo: 'faq' },
  { path: '/blog', file: 'blog', seo: 'guide' },
  { path: '/artikel', file: 'artikel', seo: 'blog' },
]
