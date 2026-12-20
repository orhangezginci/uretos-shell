import React, { useEffect, useRef, useState } from 'react'
import ReactDOM from 'react-dom'

function PoppedItemWindow({ id, label, content, targetScreen, onClose }) {
  const popupRef = useRef(null)
  const containerRef = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const width = 400
    const height = 300

    // Ohne Ziel-Screen: Standardverhalten wie bisher (Browser entscheidet Position)
    // Mit Ziel-Screen: gezielt dort platzieren, mittig auf dem Zielmonitor
    const features = targetScreen
      ? `width=${width},height=${height},left=${targetScreen.left + Math.round((targetScreen.width - width) / 2)},top=${targetScreen.top + Math.round((targetScreen.height - height) / 2)}`
      : `width=${width},height=${height}`

    const popup = window.open('', `popout-${id}`, features)
    if (!popup) {
      alert('Popup wurde vom Browser blockiert. Bitte Popups für diese Seite erlauben.')
      onClose()
      return
    }

    popup.document.title = label
    const style = popup.document.createElement('style')
    style.textContent = `
      * { box-sizing: border-box; }
      body { margin: 0; background: #0d1117; color: #e6edf3; font-family: system-ui, sans-serif; }
      .popout-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        background: #21262d;
        padding: 0.5rem 0.75rem;
        border-bottom: 1px solid #30363d;
        font-size: 0.85rem;
      }
      .popout-back-btn {
        background: none;
        border: 1px solid #30363d;
        color: #58a6ff;
        border-radius: 4px;
        padding: 0.15rem 0.5rem;
        cursor: pointer;
        font-size: 1rem;
        line-height: 1;
      }
      .popout-back-btn:hover { background: #1c2733; }
      .popout-content { padding: 1rem; }
    `
    popup.document.head.appendChild(style)

    const container = popup.document.createElement('div')
    popup.document.body.appendChild(container)

    popupRef.current = popup
    containerRef.current = container
    setReady(true)

    const checkClosed = setInterval(() => {
      if (popup.closed) {
        clearInterval(checkClosed)
        onClose()
      }
    }, 500)

    return () => {
      clearInterval(checkClosed)
      if (!popup.closed) popup.close()
    }
  }, [id])

  if (!ready || !containerRef.current) return null

  return ReactDOM.createPortal(
    <>
      <div className="popout-header">
        <span>{label}</span>
        <button className="popout-back-btn" onClick={onClose} title="Zurückholen">
          ↩
        </button>
      </div>
      <div className="popout-content">{content}</div>
    </>,
    containerRef.current
  )
}

export default PoppedItemWindow