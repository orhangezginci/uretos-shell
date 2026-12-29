import React, { useCallback, useEffect, useState } from 'react'
import { getWorkplace, logout, refresh } from './auth.js'
import { ActivatePage, FirstAdminPage, LoginPage, MessagePage, NewPasswordPage } from './AuthPages.jsx'

const REFRESH_MS = 10 * 60 * 1000 // das Sitzungs-JWT gilt 15 Minuten
const RETRY_MS = 30 * 1000
const SESSION_ENDED = ['not_logged_in', 'workplace_not_activated', 'licence_blocked']

// Zeigt je nach Zustand Aktivierung, ersten Administrator, Anmeldung oder die Shell selbst.
function AuthGate({ children }) {
  const [state, setState] = useState({ page: 'loading' })

  const showUser = useCallback((user) => setState({ page: user.must_change_password ? 'new-password' : 'shell', user }), [])

  const start = useCallback(async (notice) => {
    try {
      const workplace = await getWorkplace()
      if (!workplace.activated) return setState({ page: 'activate' })
      if (workplace.licence_status !== 'active') return setState({ page: 'blocked' })
      if (workplace.needs_first_admin) return setState({ page: 'first-admin' })
      try {
        showUser(await refresh())
      } catch (err) {
        if (!SESSION_ENDED.includes(err.code)) throw err
        setState({ page: 'login', workplace, notice })
      }
    } catch {
      setState({ page: 'unavailable' })
    }
  }, [showUser])

  useEffect(() => { start() }, [start])

  // Hält die Anmeldung am Leben und merkt, wenn sie beendet, der Benutzer gesperrt oder der PC freigegeben wurde.
  const loggedIn = state.page === 'shell' || state.page === 'new-password'
  useEffect(() => {
    if (!loggedIn) return
    let timer
    let stopped = false
    let running = false
    const renew = async () => {
      if (running) return
      running = true
      clearTimeout(timer)
      let next = REFRESH_MS
      try {
        const user = await refresh()
        if (!stopped) showUser(user)
      } catch (err) {
        if (stopped) return
        if (SESSION_ENDED.includes(err.code)) return start('Ihre Sitzung ist beendet. Bitte melden Sie sich erneut an.')
        next = RETRY_MS // uretOS ist gerade nicht erreichbar: die Shell bleibt offen
      } finally {
        running = false
      }
      if (!stopped) timer = setTimeout(renew, next)
    }
    // Nach dem Ruhezustand des PCs laufen Timer zu spät.
    const onVisible = () => document.visibilityState === 'visible' && renew()
    timer = setTimeout(renew, REFRESH_MS)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      stopped = true
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [loggedIn, showUser, start])

  const handleLogout = async () => {
    try {
      await logout()
    } catch {
      return alert('Abmelden ist gerade nicht möglich, uretOS ist nicht erreichbar.')
    }
    start()
  }

  switch (state.page) {
    case 'loading':
      return null
    case 'activate':
      return <ActivatePage onDone={start} />
    case 'first-admin':
      return <FirstAdminPage onDone={start} onUser={showUser} />
    case 'login':
      return <LoginPage workplace={state.workplace} notice={state.notice} onDone={start} onUser={showUser} />
    case 'new-password':
      return <NewPasswordPage onUser={showUser} onLogout={handleLogout} />
    case 'blocked':
      return <MessagePage title="Lizenz gesperrt" text="Die Lizenz Ihres Unternehmens ist gesperrt. Bitte wenden Sie sich an uretOS." onRetry={() => start()} />
    case 'unavailable':
      return <MessagePage title="uretOS ist nicht erreichbar" text="Bitte prüfen Sie die Netzwerkverbindung und versuchen Sie es erneut." onRetry={() => start()} />
    default:
      return children({ user: state.user, onLogout: handleLogout })
  }
}

export default AuthGate
