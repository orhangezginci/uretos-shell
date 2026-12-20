import React from 'react'
import { MODULES } from './modules.js'

function Launchpad({ onOpenModule }) {
  return (
    <div className="launchpad">
      <h1 className="launchpad-title">uretOS</h1>
      <div className="launchpad-grid">
        {MODULES.map((mod) => (
          <button
            key={mod.id}
            className="launchpad-tile"
            onClick={() => onOpenModule(mod.id)}
          >
            <span className="launchpad-tile-icon">{mod.icon}</span>
            <span className="launchpad-tile-label">{mod.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default Launchpad