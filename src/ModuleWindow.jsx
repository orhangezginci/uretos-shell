import React, { useState, useRef, useCallback } from 'react'
import { getSnapZone } from './snapZones.js'
import CockpitContent from './CockpitContent.jsx'

const MIN_WIDTH = 280
const MIN_HEIGHT = 200

function ModuleWindow({
  module,
  offset,
  zIndex,
  onClose,
  onFocus,
  poppedOutIds,
  onPopOutItem,
  onBringBackItem,
}) {
  const [position, setPosition] = useState({
    top: 80 + offset * 30,
    left: 200 + offset * 30,
  })
  const [size, setSize] = useState({ width: 400, height: 300 })
  const [snapPreview, setSnapPreview] = useState(null)

  const dragOffset = useRef({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)

  const resizeStart = useRef({ x: 0, y: 0, width: 0, height: 0 })
  const [resizing, setResizing] = useState(false)

  // --- Drag (Header) ---
  const handlePointerDown = (e) => {
    onFocus()
    dragOffset.current = {
      x: e.clientX - position.left,
      y: e.clientY - position.top,
    }
    setDragging(true)
  }

  const handlePointerMove = useCallback((e) => {
    setPosition({
      left: e.clientX - dragOffset.current.x,
      top: e.clientY - dragOffset.current.y,
    })
    setSnapPreview(getSnapZone(e.clientX, e.clientY))
  }, [])

  const handlePointerUp = useCallback(() => {
    setDragging(false)
    setSnapPreview((currentPreview) => {
      if (currentPreview) {
        setPosition({ top: currentPreview.top, left: currentPreview.left })
        setSize({ width: currentPreview.width, height: currentPreview.height })
      }
      return null
    })
  }, [])

  React.useEffect(() => {
    if (!dragging) return
    document.addEventListener('pointermove', handlePointerMove)
    document.addEventListener('pointerup', handlePointerUp)
    return () => {
      document.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('pointerup', handlePointerUp)
    }
  }, [dragging, handlePointerMove, handlePointerUp])

  // --- Resize (Ecke) ---
  const handleResizePointerDown = (e) => {
    e.stopPropagation()
    onFocus()
    resizeStart.current = {
      x: e.clientX,
      y: e.clientY,
      width: size.width,
      height: size.height,
    }
    setResizing(true)
  }

  const handleResizeMove = useCallback((e) => {
    const dx = e.clientX - resizeStart.current.x
    const dy = e.clientY - resizeStart.current.y
    setSize({
      width: Math.max(MIN_WIDTH, resizeStart.current.width + dx),
      height: Math.max(MIN_HEIGHT, resizeStart.current.height + dy),
    })
  }, [])

  const handleResizeUp = useCallback(() => {
    setResizing(false)
  }, [])

  React.useEffect(() => {
    if (!resizing) return
    document.addEventListener('pointermove', handleResizeMove)
    document.addEventListener('pointerup', handleResizeUp)
    return () => {
      document.removeEventListener('pointermove', handleResizeMove)
      document.removeEventListener('pointerup', handleResizeUp)
    }
  }, [resizing, handleResizeMove, handleResizeUp])

  return (
    <>
      {snapPreview && (
        <div
          className="snap-preview"
          style={{
            top: snapPreview.top,
            left: snapPreview.left,
            width: snapPreview.width,
            height: snapPreview.height,
          }}
        />
      )}
      <div
        className="module-window"
        style={{
          top: position.top,
          left: position.left,
          width: size.width,
          height: size.height,
          zIndex,
        }}
        onPointerDown={onFocus}
      >
        <div
          className="module-window-header"
          onPointerDown={handlePointerDown}
          style={{ cursor: dragging ? 'grabbing' : 'grab' }}
        >
          <span>{module.icon} {module.label}</span>
          <button className="module-window-close" onClick={onClose}>✕</button>
        </div>
        <div className="module-window-body">
          {module.id === 'cockpit' ? (
            <CockpitContent
              poppedOutIds={poppedOutIds}
              onPopOutItem={onPopOutItem}
              onBringBackItem={onBringBackItem}
            />
          ) : (
            `Inhalt von "${module.label}" kommt hier rein.`
          )}
        </div>
        <div
          className="module-window-resize-handle"
          onPointerDown={handleResizePointerDown}
        />
      </div>
    </>
  )
}

export default ModuleWindow