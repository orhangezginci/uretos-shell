import React, { useState, useRef, useEffect } from 'react'
import Launchpad from './Launchpad.jsx'
import ModuleWindow from './ModuleWindow.jsx'
import Taskbar from './Taskbar.jsx'
import ScreenBar from './ScreenBar.jsx'
import PoppedItemWindow from './PoppedItemWindow.jsx'
import { useScreenDetails } from './useScreenDetails.js'
import { saveLayout, loadLayout, resolveScreenForItem } from './layoutStorage.js'
import { MODULES } from './modules.js'
import { MACHINES } from './machines.js'
import MachineContent from './MachineContent.jsx'

function App({ user, onLogout }) {
  const [openModules, setOpenModules] = useState([])
  const [poppedOutItems, setPoppedOutItems] = useState([]) // [{ id, label, content, screenId }]
  const [loadWarning, setLoadWarning] = useState(null)
  const zCounter = useRef(10)
  const { screens, error, requested, requestScreens } = useScreenDetails()

  const bringToFront = (id) => {
    zCounter.current += 1
    setOpenModules((prev) =>
      prev.map((m) => (m.id === id ? { ...m, zIndex: zCounter.current } : m))
    )
  }

  const openModule = (id) => {
    setOpenModules((prev) => {
      const exists = prev.find((m) => m.id === id)
      zCounter.current += 1
      if (exists) {
        return prev.map((m) =>
          m.id === id ? { ...m, zIndex: zCounter.current } : m
        )
      }
      return [...prev, { id, zIndex: zCounter.current }]
    })
  }

  const closeModule = (id) => {
    setOpenModules((prev) => prev.filter((m) => m.id !== id))
  }

  const popOutItem = (item, screenId) => {
    setPoppedOutItems((prev) =>
      prev.some((p) => p.id === item.id) ? prev : [...prev, { ...item, screenId }]
    )
  }

  const bringBackItem = (id) => {
    setPoppedOutItems((prev) => prev.filter((p) => p.id !== id))
  }

  const poppedOutIds = poppedOutItems.map((p) => p.id)

  const occupiedByScreen = {}
  poppedOutItems.forEach((item) => {
    if (item.screenId) {
      if (!occupiedByScreen[item.screenId]) occupiedByScreen[item.screenId] = []
      occupiedByScreen[item.screenId].push(item.label)
    }
  })

  const handleDropOnScreen = (itemId, screenId) => {
    const machine = MACHINES.find((m) => m.id === itemId)
    if (!machine) return
    popOutItem(
      { id: machine.id, label: machine.label, content: <MachineContent machine={machine} /> },
      screenId
    )
  }

  const handleSaveLayout = () => {
    saveLayout({ openModules, poppedOutItems, screens })
  }

  const handleLoadLayout = () => {
    const layout = loadLayout()
    if (!layout) return

    setOpenModules(
      layout.openModules.map((m) => {
        zCounter.current += 1
        return { id: m.id, zIndex: zCounter.current }
      })
    )

    const fallbackCount = { local: 0 }
    const restoredItems = []

    layout.poppedOutItems.forEach((saved) => {
      const machine = MACHINES.find((m) => m.id === saved.id)
      if (!machine) return

      const { screenId, matched } = resolveScreenForItem(saved, screens)
      if (!matched) fallbackCount.local += 1

      restoredItems.push({
        id: machine.id,
        label: machine.label,
        content: <MachineContent machine={machine} />,
        screenId: screenId || undefined, // undefined = normales Popup ohne Ziel-Koordinaten (=Hauptmonitor-Fallback)
      })
    })

    setPoppedOutItems(restoredItems)

    if (fallbackCount.local > 0) {
      setLoadWarning(
        `${fallbackCount.local} Ansicht(en) konnten nicht auf ihrem ursprünglichen Monitor wiederhergestellt werden und wurden auf den Hauptmonitor gelegt.`
      )
    } else {
      setLoadWarning(null)
    }
  }

  const activeId =
    openModules.length > 0
      ? openModules.reduce((a, b) => (a.zIndex > b.zIndex ? a : b)).id
      : null

  return (
    <>
      <ScreenBar
        screens={screens}
        error={error}
        requested={requested}
        onRequestScreens={requestScreens}
        occupiedByScreen={occupiedByScreen}
        onDropOnScreen={handleDropOnScreen}
        onSaveLayout={handleSaveLayout}
        onLoadLayout={handleLoadLayout}
        user={user}
        onLogout={onLogout}
      />
      {loadWarning && (
        <div className="load-warning">
          <span>{loadWarning}</span>
          <button onClick={() => setLoadWarning(null)}>✕</button>
        </div>
      )}
      <Launchpad onOpenModule={openModule} />
      {openModules.map((entry, index) => {
        const mod = MODULES.find((m) => m.id === entry.id)
        return (
          <ModuleWindow
            key={entry.id}
            module={mod}
            offset={index}
            zIndex={entry.zIndex}
            onClose={() => closeModule(entry.id)}
            onFocus={() => bringToFront(entry.id)}
            poppedOutIds={poppedOutIds}
            onPopOutItem={(item) => popOutItem(item)}
            onBringBackItem={bringBackItem}
          />
        )
      })}
      {poppedOutItems.map((item) => {
        const targetScreen = screens.find((s) => s.id === item.screenId)
        return (
          <PoppedItemWindow
            key={item.id}
            id={item.id}
            label={item.label}
            content={item.content}
            targetScreen={targetScreen}
            onClose={() => bringBackItem(item.id)}
          />
        )
      })}
      <Taskbar openModules={openModules} activeId={activeId} onSelect={bringToFront} />
    </>
  )
}

export default App