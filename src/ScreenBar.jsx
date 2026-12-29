import React from 'react'

function ScreenBar({
  screens,
  error,
  requested,
  onRequestScreens,
  occupiedByScreen,
  onDropOnScreen,
  onSaveLayout,
  onLoadLayout,
  user,
  onLogout,
}) {
  const handleDragOver = (e) => {
    e.preventDefault()
  }

  const handleDrop = (e, screenId) => {
    e.preventDefault()
    const itemId = e.dataTransfer.getData('text/plain')
    if (itemId) onDropOnScreen(itemId, screenId)
  }

  return (
    <div className="screenbar">
      {!requested && (
        <button className="screenbar-request-btn" onClick={onRequestScreens}>
          🖥️ Monitore erkennen
        </button>
      )}
      {error && <span className="screenbar-error">{error}</span>}
      {screens.map((screen) => {
        const occupants = occupiedByScreen[screen.id] || []
        return (
          <div
            key={screen.id}
            className="screen-icon"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, screen.id)}
          >
            <div className="screen-icon-panel">
              {occupants.length > 0 && (
                <span className="screen-icon-badge">{occupants.length}</span>
              )}
            </div>
            <div className="screen-icon-stand" />
            <span className="screen-icon-label">{screen.label}</span>

            <div className="screen-tooltip">
              <div className="screen-tooltip-title">{screen.label}</div>
              {occupants.length > 0 ? (
                <ul className="screen-tooltip-list">
                  {occupants.map((name, i) => (
                    <li key={i}>{name}</li>
                  ))}
                </ul>
              ) : (
                <div className="screen-tooltip-empty">Kein Modul aktiv</div>
              )}
            </div>
          </div>
        )
      })}

      <div className="screenbar-spacer" />

      <button className="screenbar-layout-btn" onClick={onSaveLayout} title="Aktuelles Layout speichern">
        💾 Layout speichern
      </button>
      <button className="screenbar-layout-btn" onClick={onLoadLayout} title="Gespeichertes Layout laden">
        📂 Layout laden
      </button>

      <span className="screenbar-user" title={user.role === 'admin' ? 'Administrator' : 'Benutzer'}>{user.name}</span>
      <button className="screenbar-layout-btn" onClick={onLogout}>
        Abmelden
      </button>
    </div>
  )
}

export default ScreenBar