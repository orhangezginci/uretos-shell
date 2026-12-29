import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import AuthGate from './AuthGate.jsx'
import './style.css'

if (window.location.hostname === '127.0.0.1') {
  // Für den Browser wäre das ein anderer Rechner als localhost: Der PC müsste zweimal aktiviert werden.
  window.location.hostname = 'localhost'
} else {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <AuthGate>{({ user, onLogout }) => <App user={user} onLogout={onLogout} />}</AuthGate>
  )
}
