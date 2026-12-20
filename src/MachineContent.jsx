import React, { useState, useEffect } from 'react'

function MachineContent({ machine }) {
  const [value, setValue] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => setValue((v) => v + 1), 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="machine-tile-content">
      <strong>{machine.label}</strong>
      <p>Status: OK</p>
      <p className="machine-tile-value">Zyklen: {value}</p>
    </div>
  )
}

export default MachineContent