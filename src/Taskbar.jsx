import React from 'react'
import { MODULES } from './modules.js'

function Taskbar({ openModules, activeId, onSelect }) {
  return (
    <div className="taskbar">
      {openModules.length === 0 ? (
        <span className="taskbar-status">uretOS bereit — keine Module geöffnet</span>
      ) : (
        openModules.map((entry) => {
          const mod = MODULES.find((m) => m.id === entry.id)
          const isActive = entry.id === activeId
          return (
            <button
              key={entry.id}
              className={`taskbar-item${isActive ? ' taskbar-item-active' : ''}`}
              onClick={() => onSelect(entry.id)}
              title={mod.label}
            >
              <span className="taskbar-item-icon">{mod.icon}</span>
              <span className="taskbar-item-label">{mod.label}</span>
            </button>
          )
        })
      )}
    </div>
  )
}

export default Taskbar