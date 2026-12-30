import React from 'react'

// Gleicher Rechnername wie die Shell, sonst gilt die Anmeldung dort nicht
const SPATIAL_COCKPIT_URL = import.meta.env.VITE_COCKPIT_URL || `http://${window.location.hostname}:3000`

function CockpitContent() {
  return (
    <div className="spatial-cockpit-frame">
      <iframe
        src={SPATIAL_COCKPIT_URL}
        title="Spatial Cockpit"
        className="spatial-cockpit-iframe"
      />
    </div>
  )
}

export default CockpitContent
