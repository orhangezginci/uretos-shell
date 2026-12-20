import React, { useState, useRef } from 'react'
import ReactDOM from 'react-dom'

function PoppableBox({ id, label, children }) {
  const [isPopped, setIsPopped] = useState(false)
  const popupRef = useRef(null)
  const containerRef = useRef(null)

  const handlePopOut = () => {
    const popup = window.open('', `popout-${id}`, 'width=400,height=300')
    if (!popup) {
      alert('Popup wurde vom Browser blockiert. Bitte Popups für diese Seite erlauben.')
      return
    }

    popup.document.title = label

    const style = popup.document.createElement('style')
    style.textContent = `
      body { margin: 0; background: #0d1117; color: #e6edf3; font-family: system-ui, sans-serif; padding: 1rem; }
    `
    popup.document.head.appendChild(style)

    const container = popup.document.createElement('div')
    popup.document.body.appendChild(container)
    containerRef.current = container
    popupRef.current = popup

    setIsPopped(true)
  }

  if (isPopped && popupRef.current && !popupRef.current.closed) {
    return ReactDOM.createPortal(children, containerRef.current)
  }

  return (
    <div className="poppable-box">
      <div className="poppable-box-header">
        <span>{label}</span>
        <button className="poppable-box-popout-btn" onClick={handlePopOut} title="Auf externen Monitor">
          ⇱
        </button>
      </div>
      <div className="poppable-box-body">{children}</div>
    </div>
  )
}

export default PoppableBox