/**
 * Deutsche Texte; Referenz für alle Schlüssel. Neue Schlüssel zuerst hier
 * eintragen, `en.ts` meldet fehlende oder überzählige Schlüssel dann als Typfehler.
 * Texte nutzen die vue-i18n-Syntax (`{name}`, `@`, `|` maskieren).
 */
const de = {
  seo: {
    landing: {
      title: 'Fotocollage erstellen – kostenlos, ohne Anmeldung | KodiniTools',
      description:
        'Fotocollage erstellen ohne Anmeldung, App und Wasserzeichen: 14 Layouts, Bildbearbeitung und Texte direkt im Browser. Ihre Bilder bleiben auf Ihrem Gerät.',
    },
    editor: {
      title: 'Collage-Editor – Fotos zusammenstellen | KodiniTools',
      description:
        'Ziehen Sie Ihre Bilder auf die Leinwand, wählen Sie ein Layout und bearbeiten Sie Helligkeit, Rahmen, Schatten und Text. Lokal im Browser, DSGVO-konform.',
    },
    faq: {
      title: 'Häufige Fragen zum Collage-Macher | KodiniTools',
      description:
        'Antworten rund um den kostenlosen Bilder-Collage-Macher: Datenschutz, unterstützte Formate, Layouts, Export und Bedienung.',
    },
    blog: {
      title: 'Blog – Tipps für Foto-Collagen | KodiniTools',
      description:
        'Anleitungen, Tipps und Ideen für beeindruckende Foto-Collagen mit dem kostenlosen KodiniTools Collage-Macher.',
    },
    guide: {
      title: 'Anleitung – Der komplette Guide zum Collage-Maker | KodiniTools',
      description:
        'Alle Funktionen des kostenlosen KodiniTools Collage-Machers Schritt für Schritt: Bilder hochladen, Layouts, Bildbearbeitung, Text, Export und Vorlagen.',
    },
  },
  app: {
    title: 'Bilder-Collage-Macher',
    subtitle: 'Erstelle deine eigene Foto-Collage im Browser',
    backToHome: 'Zurück zur Startseite',
  },
  nav: {
    brand: 'Fotocollage',
    label: 'Collage-Maker-Navigation',
    switchToLight: 'Helles Design',
    switchToDark: 'Dunkles Design',
    home: 'Startseite',
    editor: 'Editor',
    faq: 'FAQ',
    guide: 'Anleitung',
    blog: 'Blog',
  },
  blogPage: {
    tag: 'Blog',
    title: 'Aus dem Blog',
    subtitle:
      'Anleitungen und Tipps zum Collage-Maker auf kodinitools.com – die Beiträge öffnen in einem neuen Tab.',
    readMore: 'Artikel lesen',
    minutes: 'Min.',
    cta: {
      title: 'Jetzt loslegen',
      subtitle: 'Kostenlos, ohne Anmeldung – direkt im Browser.',
    },
  },
  landing: {
    hero: {
      lede: 'Deine Fotos. Eine Collage.',
      videoLabel:
        'Kurzes Video: Fotos in den Editor ziehen, Layout und Effekt wählen, Text ergänzen und die Collage herunterladen',
      title: 'Fotocollage erstellen – direkt im Browser, kostenlos und ohne Anmeldung',
      titleLead: 'Fotocollage erstellen –',
      titleAccent: 'direkt im Browser, kostenlos und ohne Anmeldung',
      subtitle:
        'Kombiniere deine Fotos in 14 Layout-Vorlagen wie Raster, Magazin, Spotlight oder Mauerwerk. Passe Farben, Rahmen und Texte an und speichere deine Collage als PNG, JPEG oder WebP – alle Bilder bleiben lokal auf deinem Gerät.',
    },
    cta: 'Jetzt Collage erstellen',
    heroFeatures: {
      layouts: {
        title: '14 Layout-Vorlagen',
        description:
          'Von klassischen Rastern bis zu Mosaiken: Wähle aus 14 Layouts wie Raster, Magazin, Spotlight, Mauerwerk und mehr.',
      },
      editing: {
        title: 'Umfangreiche Bildbearbeitung',
        description:
          'Helligkeit, Kontrast, Sättigung, Schatten, Rahmen und mehr. Bearbeite einzelne Bilder oder mehrere gleichzeitig mit der Batch-Funktion.',
      },
      privacy: {
        title: '100% Datenschutz',
        description:
          'Alle Bilder werden ausschließlich lokal in deinem Browser verarbeitet. Nichts wird auf Server hochgeladen. Vollständig DSGVO-konform.',
      },
    },
    allFeatures: {
      title: 'Alle Funktionen im Überblick',
      subtitle: 'Alle Werkzeuge für deine Fotocollage – direkt im Browser',
      items: {
        layouts: {
          title: '14 Layouts',
          description: 'Raster, Magazin, Spotlight, Mauerwerk, Diagonal, Panorama und mehr',
        },
        editing: {
          title: 'Bildbearbeitung',
          description: 'Helligkeit, Kontrast, Sättigung, Schärfe, Wärme und Transparenz',
        },
        text: {
          title: 'Text-Elemente',
          description: '20+ Schriftarten, Schatten, Kontur und Buchstabenabstand',
        },
        background: {
          title: 'Hintergründe',
          description: 'Farben, Bilder, Filter und verschiedene Anpassungsmodi',
        },
        filters: {
          title: 'Filter & Effekte',
          description: 'Rahmen, Schatten, abgerundete Ecken und Bildfilter',
        },
        export: {
          title: 'Flexibler Export',
          description: 'PNG, JPEG oder WebP mit einstellbarer Qualität',
        },
        templates: {
          title: 'Vorlagen',
          description: 'Speichere und lade eigene Vorlagen für wiederkehrende Projekte',
        },
        privacy: {
          title: 'Privatsphäre',
          description: 'Lokale Verarbeitung, keine Server-Uploads, DSGVO-konform',
        },
      },
    },
    howItWorks: {
      title: "So einfach funktioniert's",
      subtitle: 'In drei Schritten zur eigenen Fotocollage',
      step1: {
        title: 'Bilder auswählen',
        description:
          'Ziehe deine Fotos per Drag & Drop in den Editor oder wähle sie direkt auf deinem Gerät aus',
      },
      step2: {
        title: 'Layout wählen & anpassen',
        description: 'Wähle ein Layout, bearbeite Bilder, füge Texte hinzu',
      },
      step3: {
        title: 'Exportieren & teilen',
        description: 'Lade deine fertige Collage als PNG, JPEG oder WebP herunter',
      },
    },
    bottomCta: {
      title: 'Bereit loszulegen?',
      subtitle: 'Erstelle jetzt deine erste Fotocollage – kostenlos und ohne Registrierung.',
    },
    faq: {
      title: 'Häufige Fragen',
      more: 'Alle Fragen und Antworten',
      items: {
        format: {
          question: 'Welches Exportformat (PNG, JPEG oder WebP) soll ich wählen?',
          answer:
            'Wähle PNG für verlustfreie Qualität und gestochen scharfe Schriften oder Rahmen – ideal zum Drucken. JPEG erzeugt kleinere Dateien bei reinen Fotocollagen, während WebP die beste Kombination aus hoher Bildqualität und geringer Dateigröße für Websites und Messenger bietet. Für einen durchsichtigen Hintergrund gibt es PNG mit Transparenz, für den Druck zusätzlich PDF.',
        },
        templates: {
          question: 'Wie funktioniert das Speichern eigener Vorlagen?',
          answer:
            'Wenn du regelmäßig Collagen im selben Stil (z. B. für Social Media, Produktübersichten oder Fotobücher) erstellst, kannst du dein aktuelles Layout samt Bildern, Rahmen, Hintergrundfarbe und Textstilen als Vorlage sichern und beim nächsten Projekt direkt wieder laden. Die Vorlage wird nur in deinem Browser gespeichert.',
        },
        batch: {
          question: 'Kann ich mehrere Bilder in der Collage gleichzeitig anpassen?',
          answer:
            'Ja. Über die Batch-Funktion wendest du Helligkeit, Kontrast, Sättigung, Rahmen oder abgerundete Ecken auf alle ausgewählten Bilder gleichzeitig an, statt jedes Foto einzeln nachzubearbeiten.',
        },
        upload: {
          question: 'Werden meine Fotos auf einen Server hochgeladen?',
          answer:
            'Nein. Alle Bilder werden lokal in deinem Browser verarbeitet und zusammengesetzt. Zwischenstände und Vorlagen speichert der Browser nur auf deinem Gerät. Deine Fotos verlassen dein Gerät nicht.',
        },
        free: {
          question: 'Ist die Fotocollage kostenlos und ohne Wasserzeichen nutzbar?',
          answer:
            'Ja. Du nutzt alle 14 Layouts, Textwerkzeuge und Exportformate kostenlos, ohne Registrierung und ohne fremdes Wasserzeichen auf deinen Bildern.',
        },
      },
    },
    relatedTools: {
      title: 'Passende Bildwerkzeuge',
      subtitle: 'Weitere kostenlose KodiniTools für deine Fotos',
      items: {
        batchImageEditor: {
          title: 'Bildserie bearbeiten',
          description:
            'Passe Größe, Zuschnitt oder Wasserzeichen deiner Fotos an, bevor du sie in die Collage einfügst.',
        },
        imageConverter: {
          title: 'Bildkonverter',
          description:
            'Wandle fertige Collagen oder Einzelbilder schnell zwischen PNG, JPG, WebP und weiteren Formaten um.',
        },
        colorExtractor: {
          title: 'Kodini Farbextraktor',
          description:
            'Lies passende Hintergrund- und Rahmenfarben (HEX, RGB, HSL) direkt aus deinen Lieblingsfotos aus.',
        },
      },
    },
  },
  editor: {
    canvasDimensions: '{width} × {height} px',
    panDesktop: 'Leertaste + Ziehen oder Pfeiltasten zum Verschieben',
    panTouch: 'Mit zwei Fingern verschieben',
    tools: 'Werkzeuge',
    settings: 'Einstellungen',
    tabSelection: 'Auswahl',
    tabCanvas: 'Leinwand',
    tabExport: 'Export',
    showSettings: 'Einstellungen anzeigen',
    hidePanel: 'Einklappen',
  },
  faqPage: {
    title: 'Häufig gestellte Fragen',
    subtitle: 'Hier findest du Antworten auf die wichtigsten Fragen zum Bilder-Collage-Macher',
    categories: {
      general: 'Allgemein',
      privacy: 'Datenschutz & Sicherheit',
      features: 'Funktionen',
      export: 'Export & Speichern',
      technical: 'Technisches',
    },
    cta: {
      title: 'Noch Fragen?',
      subtitle: 'Probiere den Collage-Maker einfach aus - es ist kostenlos und ohne Registrierung.',
    },
    questions: [
      {
        question: 'Ist die Anwendung wirklich kostenlos?',
        answer:
          'Ja, der Bilder-Collage-Macher ist zu 100% kostenlos. Es gibt keine versteckten Kosten, keine Premium-Funktionen und keine Werbung. Alle Funktionen stehen dir ohne Einschränkungen zur Verfügung.',
        category: 'general',
      },
      {
        question: 'Muss ich mich registrieren oder anmelden?',
        answer:
          'Nein, du kannst den Collage-Maker sofort und ohne Registrierung nutzen. Es werden keine persönlichen Daten oder E-Mail-Adressen benötigt.',
        category: 'general',
      },
      {
        question: 'Werden meine Bilder auf einen Server hochgeladen?',
        answer:
          'Nein, alle Bilder werden ausschließlich in deinem Browser verarbeitet. Nichts wird auf einen Server hochgeladen. Deine Daten bleiben vollständig privat und lokal auf deinem Gerät. Der Collage-Maker ist damit vollständig DSGVO-konform.',
        category: 'privacy',
      },
      {
        question: 'Ist meine Privatsphäre geschützt?',
        answer:
          'Absolut. Da alle Verarbeitung lokal in deinem Browser stattfindet, haben wir keinen Zugriff auf deine Bilder. Es werden keine Cookies für Tracking verwendet und keine Daten an Dritte weitergegeben.',
        category: 'privacy',
      },
      {
        question: 'Welche Bildformate werden unterstützt?',
        answer:
          'Die Anwendung unterstützt PNG, JPG/JPEG und WebP Formate. Die maximale Dateigröße pro Bild beträgt 50MB. Große Bilder werden automatisch komprimiert, um eine flüssige Bearbeitung zu gewährleisten.',
        category: 'features',
      },
      {
        question: 'Welche Layouts gibt es?',
        answer:
          'Es stehen 14 verschiedene Layouts zur Verfügung: Freestyle, Grid 2×2, Grid 3×3, Grid 2×3, Magazine, Spotlight, Hero, Sidebar, Mosaic, Diagonal, Panorama, Focus, Triptych und Masonry. Jedes Layout ist für verschiedene Anwendungsfälle optimiert.',
        category: 'features',
      },
      {
        question: 'Kann ich Texte zu meiner Collage hinzufügen?',
        answer:
          'Ja! Du kannst beliebig viele Textelemente hinzufügen. Es stehen über 20 verschiedene Schriftarten zur Verfügung, darunter System-Schriftarten und Designer-Fonts. Du kannst Schriftgröße, Farbe, Ausrichtung, Buchstabenabstand, Schatten und sogar eine Textkontur einstellen.',
        category: 'features',
      },
      {
        question: 'Welche Bildbearbeitungsmöglichkeiten gibt es?',
        answer:
          'Du kannst Helligkeit, Kontrast, Sättigung, Lichter, Schatten, Wärme und Schärfe anpassen. Zusätzlich gibt es Einstellungen für Transparenz, Rahmen (mit verschiedenen Stilen und Schatten), abgerundete Ecken und Bildschatten. Die Batch-Funktion ermöglicht die gleichzeitige Bearbeitung mehrerer Bilder.',
        category: 'features',
      },
      {
        question: 'In welchen Formaten kann ich meine Collage exportieren?',
        answer:
          'Du kannst deine fertige Collage als PNG (verlustfrei, mit Transparenz), JPEG (komprimiert) oder WebP (modern, effizient) herunterladen. Bei JPEG und WebP kannst du zusätzlich die Qualität von 10% bis 100% einstellen.',
        category: 'export',
      },
      {
        question: 'Kann ich meine Collage speichern und später weiterbearbeiten?',
        answer:
          'Ja! Es gibt zwei Möglichkeiten: 1) Die automatische Speicherung sichert deine Arbeit laufend im Browser. Wenn du die Seite später wieder öffnest, kannst du dort weitermachen. 2) Du kannst deine Collage als Vorlage speichern und jederzeit wieder laden.',
        category: 'export',
      },
      {
        question: 'Was ist die maximale Canvas-Größe?',
        answer:
          'Die Leinwand kann bis zu 8000×8000 Pixel groß sein. Es gibt auch vordefinierte Größen für Instagram Post (1080×1080), Instagram Story (1080×1920), Facebook Cover (820×312) und YouTube Thumbnail (1280×720).',
        category: 'export',
      },
      {
        question: 'Funktioniert die Anwendung offline?',
        answer:
          'Nach dem ersten Laden der Seite funktioniert die Anwendung offline, da alle Verarbeitungen im Browser stattfinden. Du benötigst nur eine Internetverbindung für den initialen Seitenaufruf.',
        category: 'technical',
      },
      {
        question: 'Welche Browser werden unterstützt?',
        answer:
          'Der Collage-Maker funktioniert in allen modernen Browsern: Google Chrome, Mozilla Firefox, Microsoft Edge, Apple Safari und Opera. Für die beste Erfahrung empfehlen wir die neueste Version deines Browsers.',
        category: 'technical',
      },
      {
        question: 'Gibt es Tastaturkürzel?',
        answer:
          'Ja! Drücke Shift+? um alle verfügbaren Tastaturkürzel anzuzeigen. Dazu gehören Strg+Z (Rückgängig), Strg+Y (Wiederherstellen), Strg+A (Alle auswählen), Strg+D (Duplizieren), T (Text hinzufügen) und viele mehr.',
        category: 'technical',
      },
      {
        question: 'Ist die Anwendung Open Source?',
        answer:
          'Ja, der Bilder-Collage-Macher ist Open Source unter der MIT-Lizenz. Du kannst den Quellcode einsehen, zur Entwicklung beitragen oder das Tool selbst hosten.',
        category: 'technical',
      },
    ],
  },
  upload: {
    title: 'Bilder hochladen',
    dragDrop: 'Bilder oder Ordner hierher ziehen',
    button: 'Bilder auswählen',
    buttonFolder: 'Ordner auswählen',
    formats: 'PNG, JPG, WebP (max. 50MB pro Bild)',
    processing: 'Bilder werden optimiert...',
    pasteHint: 'oder Ctrl+V zum Einfügen aus der Zwischenablage',
    keepOriginal: 'Originalauflösung beibehalten',
    keepOriginalHint: 'Ohne Optimierung – beste Qualität, aber höherer Speicherbedarf.',
  },
  layout: {
    title: 'Layout',
    freestyle: 'Freestyle',
    grid2x2: 'Grid 2×2',
    grid3x3: 'Grid 3×3',
    grid2x3: 'Grid 2×3',
    magazine: 'Magazin',
    spotlight: 'Spotlight',
    hero: 'Hero',
    sidebar: 'Sidebar',
    mosaic: 'Mosaik',
    diagonal: 'Diagonal',
    panorama: 'Panorama',
    focus: 'Fokus',
    triptych: 'Triptychon',
    masonry: 'Mauerwerk',
    withSelectedImages: '{count} ausgewählte Bilder werden mit Layout hinzugefügt',
    noImages: 'Wählen Sie Bilder aus der Galerie oder laden Sie neue hoch',
    gapHorizontal: 'Abstand horizontal',
    gapVertical: 'Abstand vertikal',
  },
  stylePresets: {
    title: 'Effekte',
    subtitle: 'Ein Klick wendet Ecken, Schatten und Bildlooks auf deine Bilder an.',
    noImages: 'Lade zuerst Bilder hoch, um Effekte anzuwenden.',
    scopeAll: 'Wird auf alle {count} Bilder der Leinwand angewendet',
    scopeSelected: 'Wird auf {count} ausgewählte Bilder angewendet',
    original: 'Original',
    rounded: 'Abgerundet',
    circle: 'Kreis',
    shadow: 'Schatten',
    softCard: 'Weiche Karte',
    vintage: 'Vintage',
    blackWhite: 'Schwarz-Weiß',
    vivid: 'Lebendig',
  },
  frameGallery: {
    title: 'Bildrahmen Vorlagen',
    subtitle: 'Ein Klick übernimmt einen Rahmen für deine ausgewählten Bilder.',
    noImages: 'Lade zuerst Bilder hoch, um Rahmen anzuwenden.',
    scopeAll: 'Wird auf alle {count} Bilder der Leinwand angewendet',
    scopeSelected: 'Wird auf {count} ausgewählte Bilder angewendet',
    none: 'Kein Rahmen',
    thinBlack: 'Dünn Schwarz',
    thinWhite: 'Dünn Weiß',
    boldBlack: 'Kräftig Schwarz',
    whiteRounded: 'Weiß gerundet',
    polaroid: 'Polaroid',
    goldElegant: 'Gold elegant',
    doubleDark: 'Doppellinie',
    dashed: 'Gestrichelt',
    shadowFloat: 'Schwebend',
    thickRounded: 'Dick gerundet',
    circle: 'Kreis',
  },
  canvas: {
    size: 'Canvas-Größe',
    width: 'Breite',
    height: 'Höhe',
    background: 'Hintergrund',
    backgroundImage: 'Hintergrundbild',
    removeBackgroundImage: 'Hintergrundbild entfernen',
    backgroundFit: 'Anpassungsmodus',
    backgroundFitHint:
      'Das Hintergrundbild passt sich automatisch an die Canvas-Größe an. Klicken Sie auf das Bild, um es zu bearbeiten.',
    fitCover: 'Ausfüllen (Cover)',
    fitContain: 'Einpassen (Contain)',
    fitStretch: 'Strecken',
    fitTile: 'Kacheln',
    zoom: 'Zoom',
    resetView: 'Ansicht zurücksetzen',
    zoomHint:
      'Nutzen Sie die Scrollbalken zur Navigation bei Vergrößerung. Zoom betrifft nur die Anzeige, nicht den Export.',
    selected: 'Ausgewählt',
    editBackground: 'Hintergrundbild bearbeiten',
    colorReplacesImage: 'Bei Farbauswahl wird das Hintergrundbild ersetzt',
    blur: 'Unschärfe',
    keepAspectRatio: 'Seitenverhältnis beibehalten',
    on: 'An',
    off: 'Aus',
    scaleContent: 'Inhalte mitskalieren',
    border: 'Rahmen',
    cornerRadius: 'Ecken abrunden',
    largeSizeWarning:
      'Sehr große Leinwände (über 4096 px) können auf Mobilgeräten – besonders iOS – beim Export fehlschlagen (leeres Bild).',
  },
  images: {
    title: 'Bilder',
    empty: 'Keine Bilder hochgeladen',
    remove: 'Entfernen',
    selected: 'Ausgewählt',
  },
  thumbnailBar: {
    title: 'Bilder auf Canvas',
    imageAlt: 'Bild {index}',
    remove: 'Bild entfernen',
    selected: '{count} ausgewählt',
    deselectAll: 'Auswahl aufheben',
    hint: 'Strg+Klick für Mehrfachauswahl',
    reorderHint: 'Ziehen zum Umsortieren der Ebenen',
    layerNumber: 'Ebene {n}',
  },
  gallery: {
    selectAll: 'Alle auswählen',
    deselectAll: 'Auswahl aufheben',
    addToCanvas: '{count} zu Canvas',
    addSelectedToCanvas: 'Ausgewählte zu Canvas hinzufügen',
    setAsBackground: 'Als Hintergrund setzen',
    deleteSelected: '{count} löschen',
    selectedInfo: '{count} Bild(er) ausgewählt',
    hint: 'Klicken zum Auswählen, Strg+Klick für Mehrfachauswahl, oder per Drag-Drop auf Canvas ziehen',
    layoutHint: 'Tipp: Wählen Sie ein Layout, um ausgewählte Bilder direkt mit Layout hinzuzufügen',
    doubleClickHint: 'Doppelklick für Vorschau',
    preview: 'Bildvorschau',
    previewTitle: 'Dateiname',
    previewFormat: 'Format',
    previewSize: 'Größe',
    previewDimensions: 'Abmessungen',
    selectImage: 'Bild auswählen',
    deselectImage: 'Auswahl aufheben',
    addThisToCanvas: 'Zu Canvas hinzufügen',
    deleteConfirmTitle: 'Bild löschen?',
    deleteConfirmMessage: 'Dieses Bild wird endgültig aus der Galerie entfernt.',
    deleteConfirmOnCanvas:
      'Es befindet sich noch {count}× auf dem Canvas und wird auch von dort und aus der Vorschauleiste entfernt.',
    deleteConfirmBackground:
      'Das Hintergrundbild der Leinwand stammt daraus und wird mit entfernt.',
    deleteConfirmConfirm: 'Löschen',
    deleteConfirmCancel: 'Abbrechen',
    deleteSelectedConfirmTitle: '{count} Bilder löschen?',
    deleteSelectedConfirmMessage: 'Diese Bilder werden endgültig aus der Galerie entfernt.',
    dontAskAgain: 'Nicht mehr fragen',
  },
  export: {
    title: 'Exportieren',
    format: 'Format',
    quality: 'Qualität',
    preview: 'Vorschau',
    previewTitle: 'Vorschau der Collage',
    previewAlt: 'Vorschau der fertigen Collage',
    close: 'Schließen',
    download: 'Herunterladen',
    print: 'Drucken',
    pngTransparent: 'PNG (Transparent)',
    filenameDialogTitle: 'Dateiname festlegen',
    filenameLabel: 'Dateiname',
    filenameConfirm: 'Speichern',
    filenameCancel: 'Abbrechen',
    share: 'Teilen',
    copy: 'Kopieren',
    shareTitle: 'Meine Collage',
    shareReadyTitle: 'Collage ist bereit',
    shareReadyText: 'Dein Browser braucht noch einen Klick, um das Teilen-Menü zu öffnen.',
  },
  controls: {
    clear: 'Alles löschen',
    rotate: 'Drehen',
    scale: 'Skalieren',
  },
  imageControls: {
    title: 'Bildbearbeitung',
    size: 'Größe',
    position: 'Position',
    positionX: 'X-Position',
    positionY: 'Y-Position',
    layer: 'Ebene',
    toFront: 'Nach vorne',
    toBack: 'Nach hinten',
    forward: 'Eine Ebene vor',
    backward: 'Eine Ebene zurück',
    align: 'Ausrichten & Verteilen',
    alignLeft: 'Linksbündig ausrichten',
    alignCenterH: 'Horizontal zentrieren',
    alignRight: 'Rechtsbündig ausrichten',
    alignTop: 'Oben ausrichten',
    alignMiddleV: 'Vertikal zentrieren',
    alignBottom: 'Unten ausrichten',
    distributeH: 'Horizontal',
    distributeV: 'Vertikal',
    distributeHorizontal: 'Horizontal gleichmäßig verteilen (min. 3 Bilder)',
    distributeVertical: 'Vertikal gleichmäßig verteilen (min. 3 Bilder)',
    resetChanges: 'Änderungen zurücksetzen',
    delete: 'Bild löschen',
    deleteMultiple: '{count} Bilder löschen',
    noSelection: 'Kein Bild ausgewählt',
    lockAspectRatio: 'Seitenverhältnis sperren',
    locked: 'Gesperrt',
    unlocked: 'Entsperrt',
    shiftHint:
      'Tipp: Halten Sie die Shift-Taste beim Ziehen der Handles, um das Sperren zu togglen',
    ctrlClickHint: 'Strg+Klick für Mehrfachauswahl, Strg+A für alle',
    multiSelection: '{count} Bilder ausgewählt',
    multiSelectionHint: 'Änderungen werden auf alle ausgewählten Bilder angewandt',
    selectAll: 'Alle auswählen',
    deselectAll: 'Auswahl aufheben',
    opacity: 'Deckkraft',
    borderRadius: 'Ecken abrunden',
    transform: 'Transformation',
    flipHorizontal: 'Horizontal spiegeln',
    flipVertical: 'Vertikal spiegeln',
    flipHorizontalShort: 'Horizontal',
    flipVerticalShort: 'Vertikal',
    skewHorizontal: 'Neigung horizontal',
    skewVertical: 'Neigung vertikal',
    distort: 'Verzerren',
    distortOn: 'An',
    distortOff: 'Aus',
    distortReset: 'Verzerrung zurücksetzen',
    distortResetShort: 'Zurücksetzen',
    distortApply: 'Übernehmen',
    distortApplyHint:
      'Verzerrung ins Bild übernehmen – danach wirken Rahmen, Schatten und runde Ecken wieder',
    distortHint: 'Eckpunkte einzeln ziehen, um das Bild frei zu verformen.',
    crop: 'Zuschneiden',
    cropFree: 'Frei',
    cropReset: 'Zuschnitt zurücksetzen',
    cropPresetHint: 'Auf Seitenverhältnis {ratio} zuschneiden',
    cropTop: 'Oben',
    cropBottom: 'Unten',
    cropLeft: 'Links',
    cropRight: 'Rechts',
    imageFilters: 'Bildfilter',
    brightness: 'Helligkeit',
    contrast: 'Kontrast',
    highlights: 'Lichter',
    shadows: 'Tiefen',
    saturation: 'Sättigung',
    warmth: 'Wärme',
    sharpness: 'Schärfe',
    resetValue: 'Zurücksetzen',
    border: 'Bildrand',
    borderEnabled: 'Aktiviert',
    borderDisabled: 'Deaktiviert',
    borderWidth: 'Randbreite',
    borderColor: 'Randfarbe',
    borderStyle: 'Randstil',
    borderStyleSolid: 'Durchgehend',
    borderStyleDashed: 'Gestrichelt',
    borderStyleDotted: 'Gepunktet',
    borderStyleDouble: 'Doppelt',
    borderShadow: 'Randschatten',
    borderShadowEnabled: 'Aktiviert',
    borderShadowDisabled: 'Deaktiviert',
    borderShadowOffsetX: 'Randschatten X-Versatz',
    borderShadowOffsetY: 'Randschatten Y-Versatz',
    borderShadowBlur: 'Randschattenunschärfe',
    borderShadowColor: 'Randschattenfarbe',
    shadow: 'Bildschatten',
    shadowEnabled: 'Schatten aktivieren',
    shadowOffsetX: 'Schatten X-Versatz',
    shadowOffsetY: 'Schatten Y-Versatz',
    shadowBlur: 'Schattenunschärfe',
    shadowColor: 'Schattenfarbe',
  },
  grid: {
    title: 'Hilfsraster',
    enabled: 'Raster anzeigen',
    on: 'An',
    off: 'Aus',
    size: 'Rastergröße',
    hint: 'Das Raster ist nur zur Orientierung und wird beim Export nicht mitgespeichert',
  },
  text: {
    defaultContent: 'Neuer Text',
    systemFonts: 'Systemschriften',
    customFonts: 'Weitere Schriften',
    title: 'Text',
    addText: 'Text hinzufügen',
    empty: 'Keine Texte hinzugefügt',
    noSelection: 'Kein Text ausgewählt',
    content: 'Textinhalt',
    fontFamily: 'Schriftart',
    fontSize: 'Schriftgröße',
    letterSpacing: 'Buchstabenabstand',
    positionX: 'X-Position',
    positionY: 'Y-Position',
    undoPosition: 'Rückgängig',
    fontWeight: 'Schriftstärke',
    textAlign: 'Ausrichtung',
    alignLeft: 'Links',
    alignCenter: 'Mitte',
    alignRight: 'Rechts',
    color: 'Textfarbe',
    opacity: 'Deckkraft',
    shadow: 'Textschatten',
    shadowOn: 'An',
    shadowOff: 'Aus',
    shadowOffsetX: 'Schatten X-Versatz',
    shadowOffsetY: 'Schatten Y-Versatz',
    shadowBlur: 'Schattenunschärfe',
    shadowColor: 'Schattenfarbe',
    stroke: 'Textumrandung',
    strokeOn: 'An',
    strokeOff: 'Aus',
    strokeWidth: 'Umrandungsbreite',
    strokeColor: 'Umrandungsfarbe',
    delete: 'Text löschen',
  },
  templates: {
    library: 'Vorlagenbibliothek',
    all: 'Alle',
    predefined: 'Vorgefertigt',
    custom: 'Eigene',
    noTemplates: 'Keine Vorlagen verfügbar',
    useTemplate: 'Vorlage verwenden',
    deleteTemplate: 'Vorlage löschen',
    saveAsCurrent: 'Als Vorlage speichern',
    templateName: 'Vorlagenname',
    templateDescription: 'Beschreibung',
    namePlaceholder: 'z.B. Meine Geburtstagscollage',
    descriptionPlaceholder: 'Optional: Beschreibung der Vorlage',
    nameRequired: 'Bitte geben Sie einen Namen für die Vorlage ein',
    confirmDelete: 'Möchten Sie diese Vorlage wirklich löschen?',
    saveSuccess: 'Vorlage gespeichert',
    saveError:
      'Vorlage konnte nicht gespeichert werden – der Speicher ist voll. Bitte reduzieren Sie die Anzahl oder Größe der Bilder.',
    predefinedTemplates: {
      blankLandscape: {
        name: 'Leere Leinwand (Querformat)',
        description: 'Querformat 1200x800 mit weißem Hintergrund',
      },
      blankPortrait: {
        name: 'Leere Leinwand (Hochformat)',
        description: 'Hochformat 800x1200 mit weißem Hintergrund',
      },
      blankSquare: {
        name: 'Leere Leinwand (Quadrat)',
        description: 'Quadrat 1000x1000 mit weißem Hintergrund',
      },
      instagramPost: {
        name: 'Instagram Post',
        description: 'Optimiert für Instagram Posts (1080x1080)',
      },
      instagramStory: {
        name: 'Instagram Story',
        description: 'Optimiert für Instagram Stories (1080x1920)',
      },
      facebookCover: {
        name: 'Facebook Titelbild',
        description: 'Optimiert für Facebook Titelbilder (851x315)',
      },
      youtubeThumbnail: {
        name: 'YouTube Thumbnail',
        description: 'Optimiert für YouTube Thumbnails (1280x720)',
      },
      instagramPortrait: {
        name: 'Instagram Hochformat (4:5)',
        description: 'Instagram-Beiträge im Hochformat (1080x1350)',
      },
      instagramPortrait34: {
        name: 'Instagram Hochformat (3:4)',
        description: 'Instagram-Beiträge im Format 3:4 (1080x1440)',
      },
      facebookPost: {
        name: 'Facebook Beitrag (Querformat)',
        description: 'Facebook-Beiträge und Link-Vorschaubilder (1200x630)',
      },
      linkedinBanner: {
        name: 'LinkedIn Profilbanner',
        description: 'Hintergrundbild für LinkedIn-Profile (1584x396)',
      },
      xPost: {
        name: 'X Beitrag (Querformat)',
        description: 'Bilder für Beiträge auf X (1600x900)',
      },
      xHeader: {
        name: 'X Header',
        description: 'Titelbild für Profile auf X (1500x500)',
      },
      pinterestPin: {
        name: 'Pinterest Pin',
        description: 'Hochformat für Pinterest-Pins (1000x1500)',
      },
      youtubeBanner: {
        name: 'YouTube Kanalbanner',
        description: 'Banner für YouTube-Kanäle (2560x1440)',
      },
      grid2x2: {
        name: '2x2 Raster',
        description: 'Einfaches 2x2 Bildergitter',
      },
      grid3x3: {
        name: '3x3 Raster',
        description: '3x3 Bildergitter für viele Bilder',
      },
      voucher: {
        name: 'Gutschein (DIN lang)',
        description: 'Gutschein im Querformat 210x99 mm für den Druck (2480x1169)',
      },
      invitation: {
        name: 'Einladung (A6)',
        description: 'Einladung im Hochformat 105x148 mm für den Druck (1240x1748)',
      },
    },
    placeholderTexts: {
      voucher: {
        title: 'Gutschein',
        subtitle: 'für einen schönen Tag',
        details: 'Von … · gültig bis …',
      },
      invitation: {
        title: 'Einladung',
        subtitle: 'zu meinem Geburtstag',
        details: 'Datum · Uhrzeit · Ort',
      },
    },
  },
  common: {
    save: 'Speichern',
    cancel: 'Abbrechen',
    close: 'Schließen',
  },
  slider: {
    value: 'Wert',
    reset: 'Zurücksetzen',
  },
  color: {
    pick: 'Farbe wählen',
    hue: 'Farbton',
    saturation: 'Sättigung',
    lightness: 'Helligkeit',
    hex: 'Hex-Wert',
    invalidHex: 'Ungültiger Hex-Wert (z. B. #ff8800)',
  },
  shortcuts: {
    title: 'Tastaturkurzbefehle',
    close: 'Schließen',
    pressToOpen: 'Drücken Sie Shift + ? um dieses Fenster zu öffnen',
    categories: {
      selection: 'Auswahl',
      editing: 'Bearbeitung',
      navigation: 'Navigation',
      canvas: 'Canvas',
      general: 'Allgemein',
    },
    selectAll: 'Alle auswählen',
    deselectAll: 'Auswahl aufheben',
    delete: 'Ausgewählte löschen',
    duplicate: 'Duplizieren',
    rotateRight: '90° im Uhrzeigersinn drehen',
    rotateLeft: '90° gegen Uhrzeigersinn drehen',
    bringToFront: 'In den Vordergrund',
    sendToBack: 'In den Hintergrund',
    addText: 'Neuen Text hinzufügen',
    moveUp: 'Nach oben verschieben (1px)',
    moveDown: 'Nach unten verschieben (1px)',
    moveLeft: 'Nach links verschieben (1px)',
    moveRight: 'Nach rechts verschieben (1px)',
    moveUp10: 'Nach oben verschieben (10px)',
    moveDown10: 'Nach unten verschieben (10px)',
    moveLeft10: 'Nach links verschieben (10px)',
    moveRight10: 'Nach rechts verschieben (10px)',
    toggleGrid: 'Raster ein/ausblenden',
    zoomIn: 'Vergrößern',
    zoomOut: 'Verkleinern',
    resetZoom: 'Zoom zurücksetzen',
    showHelp: 'Tastaturkürzel anzeigen',
    undo: 'Rückgängig',
    redo: 'Wiederherstellen',
    shiftHint: '+ Shift für 10px Schritte',
    tips: {
      title: 'Tipps',
      multiSelect: 'Strg+Klick für Mehrfachauswahl von Bildern',
      shiftResize: 'Shift beim Skalieren hält das Seitenverhältnis (oder hebt es auf)',
    },
    pasteFromClipboard: 'Bild aus Zwischenablage einfügen',
  },
  quickActions: {
    delete: 'Löschen',
    rotate: '90° drehen',
    bringToFront: 'Nach vorne',
    sendToBack: 'Nach hinten',
  },
  toast: {
    filesSkipped:
      '{count} Datei(en) übersprungen: kein Bild, größer als 50 MB oder ein Format, das Ihr Browser nicht anzeigen kann (z. B. HEIC)',
    uploadSuccess: '{count} Bild(er) erfolgreich hochgeladen',
    uploadError: 'Fehler beim Verarbeiten der Bilder',
    exportSuccess: 'Collage erfolgreich exportiert',
    printError: 'Fehler beim Drucken der Collage',
    exportError: 'Fehler beim Exportieren der Collage',
    pasteSuccess: '{count} Bild(er) aus Zwischenablage eingefügt',
    imageDeleted: 'Bild gelöscht',
    imagesDeleted: '{count} Bilder gelöscht',
    templateApplied: 'Vorlage angewendet',
    galleryAddedToCanvas: '{count} Bild(er) zur Collage hinzugefügt',
    imageDuplicated: '{count} Bild(er) dupliziert',
    presetApplied: 'Stil angewendet',
    layoutApplied: 'Layout angewendet',
    collageCleared: 'Collage geleert',
    broughtToFront: 'In den Vordergrund',
    sentToBack: 'In den Hintergrund',
    aligned: 'Ausgerichtet',
    distributed: 'Gleichmäßig verteilt',
    backgroundSet: 'Hintergrundbild gesetzt',
    backgroundRemoved: 'Hintergrundbild entfernt',
    textAdded: 'Text hinzugefügt',
    textDeleted: 'Text gelöscht',
    frameApplied: 'Rahmen angewendet',
    undo: 'Rückgängig',
    dontShowAgain: 'Nicht mehr anzeigen',
    distortApplied: 'Verzerrung übernommen',
    distortFailed: 'Verzerrung konnte nicht übernommen werden',
    shareError: 'Fehler beim Teilen der Collage',
    copySuccess: 'Collage als Bild in die Zwischenablage kopiert',
    copyError: 'Kopieren in die Zwischenablage fehlgeschlagen',
  },
  autoSave: {
    restoreTitle: 'Vorherige Arbeit gefunden',
    restoreDescription:
      'Es wurde eine automatisch gespeicherte Collage gefunden. Möchten Sie diese wiederherstellen?',
    savedAt: 'Gespeichert am',
    restore: 'Wiederherstellen',
    continueWithout: 'Ohne Wiederherstellung fortfahren',
    discard: 'Gespeicherte Daten löschen',
  },
  handoff: {
    title: '{count} Bild empfangen | {count} Bilder empfangen',
    from: 'von {tool}',
    accept: 'Übernehmen',
    dismiss: 'Verwerfen',
  },
  faq: {
    title: 'Häufig gestellte Fragen',
    questions: [
      {
        question: 'Ist die Anwendung wirklich kostenlos?',
        answer:
          'Ja, der Bilder-Collage-Macher ist zu 100% kostenlos. Es gibt keine versteckten Kosten oder Premium-Funktionen.',
      },
      {
        question: 'Werden meine Bilder auf einem Server hochgeladen?',
        answer:
          'Nein, alle Bilder werden ausschließlich in Ihrem Browser verarbeitet. Nichts wird auf einen Server hochgeladen. Ihre Daten bleiben vollständig privat und lokal auf Ihrem Gerät.',
      },
      {
        question: 'Welche Bildformate werden unterstützt?',
        answer:
          'Die Anwendung unterstützt PNG, JPG und WebP Formate. Die maximale Dateigröße pro Bild beträgt 50MB.',
      },
      {
        question: 'Kann ich meine Collage speichern und später weiterbearbeiten?',
        answer:
          'Ja! Nutzen Sie die Vorlagenbibliothek, um Ihre aktuelle Collage als Vorlage zu speichern. Diese wird lokal in Ihrem Browser gespeichert und kann jederzeit wieder geladen werden.',
      },
      {
        question: 'In welchen Formaten kann ich meine Collage exportieren?',
        answer:
          'Sie können Ihre fertige Collage als PNG, JPEG oder WebP herunterladen. Bei JPEG und WebP können Sie zusätzlich die Qualität einstellen.',
      },
      {
        question: 'Funktioniert die Anwendung offline?',
        answer:
          'Nach dem ersten Laden der Seite funktioniert die Anwendung offline, da alle Verarbeitungen im Browser stattfinden. Sie benötigen nur eine Internetverbindung für den initialen Seitenaufruf.',
      },
    ],
  },
}

/** Struktur aller Übersetzungen; jede weitere Sprache muss sie exakt erfüllen. */
export type LocaleMessages = typeof de

export default de
