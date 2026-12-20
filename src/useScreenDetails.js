import { useState, useCallback } from 'react'

export function useScreenDetails() {
  const [screens, setScreens] = useState([])
  const [error, setError] = useState(null)
  const [requested, setRequested] = useState(false)

  const requestScreens = useCallback(async () => {
    if (!window.getScreenDetails) {
      setError('Window Management API wird von diesem Browser nicht unterstützt (nur Chrome/Edge).')
      return
    }
    try {
      const details = await window.getScreenDetails()
      setRequested(true)
      const mapScreens = () =>
        setScreens(
          details.screens.map((s, i) => ({
            id: `screen-${i}`,
            label: s.isPrimary ? 'Hauptmonitor' : `Monitor ${i + 1}`,
            left: s.availLeft,
            top: s.availTop,
            width: s.availWidth,
            height: s.availHeight,
            isPrimary: s.isPrimary,
          }))
        )
      mapScreens()
      details.addEventListener('screenschange', mapScreens)
    } catch (err) {
      setError('Zugriff auf Monitor-Informationen wurde verweigert.')
    }
  }, [])

  return { screens, error, requested, requestScreens }
}