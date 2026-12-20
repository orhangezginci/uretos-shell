const EDGE_THRESHOLD = 40
const CORNER_ZONE = 120

const SCREENBAR_HEIGHT = 64
const TASKBAR_HEIGHT = 48

export function getSnapZone(clientX, clientY) {
  const w = window.innerWidth
  const h = window.innerHeight

  // Nutzbare Fläche zwischen Screenbar (oben) und Taskbar (unten)
  const usableTop = SCREENBAR_HEIGHT
  const usableHeight = h - SCREENBAR_HEIGHT - TASKBAR_HEIGHT

  const nearLeft = clientX < EDGE_THRESHOLD
  const nearRight = clientX > w - EDGE_THRESHOLD
  const nearTop = clientY < usableTop + EDGE_THRESHOLD

  const inTopLeftCorner = clientX < CORNER_ZONE && clientY < usableTop + CORNER_ZONE
  const inTopRightCorner = clientX > w - CORNER_ZONE && clientY < usableTop + CORNER_ZONE
  const inBottomLeftCorner = clientX < CORNER_ZONE && clientY > h - CORNER_ZONE
  const inBottomRightCorner = clientX > w - CORNER_ZONE && clientY > h - CORNER_ZONE

  if (inTopLeftCorner) return { top: usableTop, left: 0, width: w / 2, height: usableHeight / 2 }
  if (inTopRightCorner) return { top: usableTop, left: w / 2, width: w / 2, height: usableHeight / 2 }
  if (inBottomLeftCorner) return { top: usableTop + usableHeight / 2, left: 0, width: w / 2, height: usableHeight / 2 }
  if (inBottomRightCorner) return { top: usableTop + usableHeight / 2, left: w / 2, width: w / 2, height: usableHeight / 2 }

  if (nearLeft) return { top: usableTop, left: 0, width: w / 2, height: usableHeight }
  if (nearRight) return { top: usableTop, left: w / 2, width: w / 2, height: usableHeight }
  if (nearTop) return { top: usableTop, left: 0, width: w, height: usableHeight }

  return null
}