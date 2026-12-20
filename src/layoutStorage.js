const STORAGE_KEY = 'uretos-shell-layout'

export function saveLayout({ openModules, poppedOutItems, screens }) {
  const layout = {
    savedAt: new Date().toISOString(),
    openModules: openModules.map((m) => ({ id: m.id })), // zIndex ist Laufzeit-Detail, nicht speichern
    poppedOutItems: poppedOutItems.map((item) => {
      const screen = screens.find((s) => s.id === item.screenId)
      return {
        id: item.id,
        label: item.label,
        target: item.screenId
          ? {
              type: 'local-screen',
              fingerprint: screen
                ? { width: screen.width, height: screen.height, left: screen.left, top: screen.top, isPrimary: screen.isPrimary }
                : null,
            }
          : null, // war nur via ⇱-Button gepoppt, kein Ziel-Screen gemerkt
      }
    }),
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(layout))
  return layout
}

export function loadLayout() {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

// Toleranz, falls sich Werte durch Skalierung/Rundung leicht verschieben
const TOLERANCE = 4

function fingerprintMatches(fp, screen) {
  if (!fp) return false
  return (
    Math.abs(fp.width - screen.width) <= TOLERANCE &&
    Math.abs(fp.height - screen.height) <= TOLERANCE &&
    Math.abs(fp.left - screen.left) <= TOLERANCE &&
    Math.abs(fp.top - screen.top) <= TOLERANCE
  )
}

// Gibt für jedes gespeicherte Item die passende aktuelle screenId zurück, oder null (=Fallback nötig)
export function resolveScreenForItem(item, currentScreens) {
  if (!item.target || item.target.type !== 'local-screen') return { screenId: null, matched: true } // kein Ziel gewünscht
  const match = currentScreens.find((s) => fingerprintMatches(item.target.fingerprint, s))
  if (match) return { screenId: match.id, matched: true }
  return { screenId: null, matched: false } // Ziel-Monitor nicht mehr da -> Fallback auf Hauptmonitor
}