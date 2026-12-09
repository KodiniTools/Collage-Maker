import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import type { Ref } from 'vue'
import { useCollageStore } from '@/stores/collage'

export function useCanvasPan(container: Ref<HTMLDivElement | null>) {
  const collage = useCollageStore()
  const containerSize = ref({ width: 0, height: 0 })
  const panOffset = ref({ x: 0, y: 0 })
  const spacePressed = ref(false)
  const borderY = ref(0)

  const padding = 32 // 16px padding on each side

  // Einpassung ohne Nutzer-Zoom: kleinster Faktor, damit die Leinwand ganz sichtbar ist.
  // Die Höhe ist die *maximale* Bühnenhöhe (CSS max-height), nicht die aktuelle: die
  // Bühne schrumpft auf die Leinwand (stageHeight), die Einpassung bleibt dadurch gleich.
  const fitScale = computed(() => {
    if (containerSize.value.width === 0 || containerSize.value.height === 0) {
      return 1
    }

    const availableWidth = containerSize.value.width - padding
    const availableHeight = containerSize.value.height - padding

    const scaleX = availableWidth / collage.settings.width
    const scaleY = availableHeight / collage.settings.height

    return Math.min(scaleX, scaleY, 1)
  })

  // Calculate auto-fit scale to keep canvas fully visible; apply user zoom on top
  const autoFitScale = computed(() => fitScale.value * collage.canvasZoom)

  /**
   * Höhe der Bühne in px: so hoch wie die eingepasste Leinwand plus Rand für die
   * Schnellaktionen (oben) und die Zoom-Steuerung (unten). Bei Zoom über 100 %
   * `null`, dann gilt die maximale Höhe (Platz zum Verschieben).
   */
  const STAGE_RESERVE = 112 // 56px oben und unten
  const stageHeight = computed<number | null>(() => {
    if (containerSize.value.height === 0 || collage.canvasZoom > 1) return null
    const fitted = Math.ceil(collage.settings.height * fitScale.value) + STAGE_RESERVE
    return Math.min(fitted, containerSize.value.height + borderY.value)
  })

  // Update container size on mount and resize
  // Höhe = maximale Innenhöhe der Bühne (max-height abzüglich Rahmen), damit die
  // Einpassung nicht von der angepassten Bühnenhöhe abhängt. Ohne max-height
  // (z. B. in Tests) wie bisher die tatsächliche Höhe.
  function updateContainerSize() {
    const el = container.value
    if (!el) return
    const styles = getComputedStyle(el)
    const border =
      (parseFloat(styles.borderTopWidth) || 0) + (parseFloat(styles.borderBottomWidth) || 0)
    const maxHeight = parseFloat(styles.maxHeight)
    borderY.value = border
    containerSize.value = {
      width: el.clientWidth,
      height:
        Number.isFinite(maxHeight) && maxHeight > 0
          ? Math.round(maxHeight - border)
          : el.clientHeight,
    }
  }

  let resizeObserver: ResizeObserver | null = null

  // Reset pan when zoom changes to 1 or less
  watch(
    () => collage.canvasZoom,
    (newZoom) => {
      if (newZoom <= 1) {
        panOffset.value = { x: 0, y: 0 }
      }
    }
  )

  // Keyboard event handlers for panning
  function handleKeyDown(e: KeyboardEvent) {
    const target = e.target as HTMLElement
    const isTextInput =
      target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable

    if (e.code === 'Space' && !spacePressed.value && !isTextInput) {
      spacePressed.value = true
      e.preventDefault()
    }

    // Arrow key panning when zoomed in
    if (collage.canvasZoom > 1 && !isTextInput) {
      const panStep = e.shiftKey ? 50 : 10
      switch (e.code) {
        case 'ArrowLeft':
          panOffset.value.x += panStep
          e.preventDefault()
          break
        case 'ArrowRight':
          panOffset.value.x -= panStep
          e.preventDefault()
          break
        case 'ArrowUp':
          panOffset.value.y += panStep
          e.preventDefault()
          break
        case 'ArrowDown':
          panOffset.value.y -= panStep
          e.preventDefault()
          break
      }
    }
  }

  function handleKeyUp(e: KeyboardEvent) {
    if (e.code === 'Space') {
      spacePressed.value = false
    }
  }

  onMounted(() => {
    updateContainerSize()

    // Watch for container resize
    if (container.value) {
      resizeObserver = new ResizeObserver(() => {
        updateContainerSize()
      })
      resizeObserver.observe(container.value)
    }

    // Die maximale Höhe hängt vom Fenster ab, auch wenn die Bühne gleich gross bleibt
    window.addEventListener('resize', updateContainerSize)

    // Add keyboard listeners for panning
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
  })

  onUnmounted(() => {
    if (resizeObserver) {
      resizeObserver.disconnect()
    }
    window.removeEventListener('resize', updateContainerSize)
    window.removeEventListener('keydown', handleKeyDown)
    window.removeEventListener('keyup', handleKeyUp)
  })

  return { autoFitScale, stageHeight, panOffset, spacePressed }
}
