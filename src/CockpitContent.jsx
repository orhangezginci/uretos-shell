import React from 'react'

const SPATIAL_COCKPIT_URL = 'http://127.0.0.1:3000'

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
