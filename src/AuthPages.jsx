import React, { useState } from 'react'
import { activate, changePassword, createFirstAdmin, formatKey, login, passwordProblem } from './auth.js'

function AuthCard({ title, text, children }) {
  return (
    <main className="auth-page">
      <h1 className="launchpad-title">uretOS</h1>
      <section className="auth-card">
        <h2>{title}</h2>
        {text && <p className="auth-text">{text}</p>}
        {children}
      </section>
    </main>
  )
}

function Field({ label, hint, ...input }) {
  return (
    <label className="auth-field">
      <span>{label}</span>
      <input required maxLength={255} {...input} />
      {hint && <small>{hint}</small>}
    </label>
  )
}

// onSubmit bekommt die Feldwerte nach "name" und wirft einen Fehler, dessen Text angezeigt wird.
function AuthForm({ submitLabel, onSubmit, children }) {
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (busy) return
    const values = Object.fromEntries(new FormData(e.currentTarget))
    setBusy(true)
    setError(null)
    try {
      await onSubmit(values)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      {children}
      {error && <p className="auth-error" role="alert">{error}</p>}
      <button className="auth-submit" disabled={busy}>
        {busy ? 'Bitte warten …' : submitLabel}
      </button>
    </form>
  )
}

function checkPassword({ password, repeated, email }) {
  const problem = passwordProblem(password, repeated, email)
  if (problem) throw new Error(problem)
}

const PASSWORD_HINT = 'Mindestens 10 Zeichen'

function KeyField() {
  const [key, setKey] = useState('')
  const handleChange = (e) => {
    const { value, selectionStart } = e.target
    // Beim Verbessern in der Mitte nicht umformatieren, sonst springt der Cursor ans Ende.
    setKey(selectionStart === value.length ? formatKey(value) : value)
  }
  return (
    <Field
      label="Aktivierungsschlüssel"
      hint="20 Zeichen, ohne 0, 1, I und O"
      name="activation_key"
      className="auth-key"
      placeholder="XXXXX-XXXXX-XXXXX-XXXXX"
      autoComplete="off"
      spellCheck={false}
      autoFocus
      value={key}
      onChange={handleChange}
    />
  )
}

export function ActivatePage({ onDone }) {
  return (
    <AuthCard
      title="uretOS aktivieren"
      text="Dieser PC ist noch nicht freigeschaltet. Den Aktivierungsschlüssel hat Ihr Unternehmen mit der Lizenz erhalten."
    >
      <AuthForm
        submitLabel="Aktivieren"
        onSubmit={async (values) => {
          await activate(values.activation_key, values.pc)
          await onDone()
        }}
      >
        <KeyField />
        <Field label="Bezeichnung dieses PCs" name="pc" placeholder="z. B. Büro Schichtleitung" maxLength={100} autoComplete="off" />
      </AuthForm>
    </AuthCard>
  )
}

export function FirstAdminPage({ onDone, onUser }) {
  return (
    <AuthCard
      title="Administrator anlegen"
      text="uretOS ist aktiviert. Legen Sie jetzt das erste Benutzerkonto Ihres Unternehmens an. Es hat Administratorrechte."
    >
      <AuthForm
        submitLabel="Konto anlegen"
        onSubmit={async (values) => {
          checkPassword(values)
          const { email, name, password } = values
          try {
            onUser(await createFirstAdmin({ email, name, password }))
          } catch (err) {
            if (err.code !== 'users_exist') throw err
            await onDone() // jemand war an einem anderen PC schneller: weiter zur Anmeldung
          }
        }}
      >
        <Field label="Name" name="name" autoComplete="name" autoFocus />
        <Field label="E-Mail" name="email" type="email" autoComplete="username" />
        <Field label="Passwort" name="password" type="password" autoComplete="new-password" hint={PASSWORD_HINT} />
        <Field label="Passwort wiederholen" name="repeated" type="password" autoComplete="new-password" />
      </AuthForm>
    </AuthCard>
  )
}

export function LoginPage({ workplace, notice, onDone, onUser }) {
  return (
    <AuthCard title="Anmelden" text={notice}>
      <AuthForm
        submitLabel="Anmelden"
        onSubmit={async ({ email, password }) => {
          try {
            onUser(await login(email, password))
          } catch (err) {
            if (!['workplace_not_activated', 'licence_blocked'].includes(err.code)) throw err
            await onDone()
          }
        }}
      >
        <Field label="E-Mail" name="email" type="email" autoComplete="username" autoFocus />
        <Field label="Passwort" name="password" type="password" autoComplete="current-password" />
      </AuthForm>
      <p className="auth-footer">{workplace.tenant_id} · {workplace.name}</p>
    </AuthCard>
  )
}

export function NewPasswordPage({ onUser, onLogout }) {
  return (
    <AuthCard
      title="Eigenes Passwort wählen"
      text="Sie haben sich mit einem Startpasswort angemeldet. Bitte ersetzen Sie es durch ein eigenes."
    >
      <AuthForm
        submitLabel="Passwort speichern"
        onSubmit={async (values) => {
          checkPassword(values)
          if (values.password === values.current) throw new Error('Das neue Passwort muss sich vom Startpasswort unterscheiden.')
          try {
            onUser(await changePassword(values.current, values.password))
          } catch (err) {
            throw err.code === 'wrong_credentials' ? new Error('Das Startpasswort ist falsch.') : err
          }
        }}
      >
        <Field label="Startpasswort" name="current" type="password" autoComplete="current-password" autoFocus />
        <Field label="Neues Passwort" name="password" type="password" autoComplete="new-password" hint={PASSWORD_HINT} />
        <Field label="Neues Passwort wiederholen" name="repeated" type="password" autoComplete="new-password" />
      </AuthForm>
      <button className="auth-link" onClick={onLogout}>Abmelden</button>
    </AuthCard>
  )
}

export function MessagePage({ title, text, onRetry }) {
  return (
    <AuthCard title={title} text={text}>
      <button className="auth-submit" onClick={onRetry}>Erneut versuchen</button>
    </AuthCard>
  )
}
