// Anmeldung an uretOS. Die Cookies sind für JavaScript nicht lesbar, der Browser schickt sie von selbst mit.
// Sie gelten pro Adresse: Shell und uretOS müssen unter demselben Rechnernamen laufen.
export const URETOS_URL = import.meta.env.VITE_URETOS_URL || `http://${window.location.hostname}:8888`

const MESSAGES = {
  mistyped_key: 'Der Aktivierungsschlüssel enthält einen Tippfehler. Bitte prüfen Sie die Eingabe.',
  unknown_key: 'Dieser Aktivierungsschlüssel ist nicht gültig.',
  no_free_workplace: 'Alle Arbeitsplätze Ihrer Lizenz sind belegt. Bitte wenden Sie sich an uretOS.',
  licence_blocked: 'Die Lizenz ist gesperrt. Bitte wenden Sie sich an uretOS.',
  invalid_licence: 'Bitte prüfen Sie die Bezeichnung des PCs.',
  wrong_credentials: 'E-Mail oder Passwort ist falsch.',
  user_blocked: 'Dieser Benutzer ist gesperrt. Bitte wenden Sie sich an Ihren Administrator.',
  invalid_user: 'Bitte prüfen Sie Name und E-Mail.',
  email_taken: 'Für diese E-Mail gibt es schon einen Benutzer.',
  weak_password: 'Dieses Passwort ist nicht erlaubt. Bitte wählen Sie ein anderes.',
  invalid_request: 'Bitte füllen Sie alle Felder aus.',
  too_many_attempts: 'Zu viele Versuche. Bitte warten Sie 15 Minuten.',
}
const UNAVAILABLE = 'uretOS ist gerade nicht erreichbar.'

export class AuthError extends Error {
  constructor(code) {
    super(MESSAGES[code] || UNAVAILABLE)
    this.code = code
  }
}

async function call(method, path, body) {
  let response, data
  try {
    response = await fetch(`${URETOS_URL}/api/v1/auth${path}`, {
      method,
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(30000),
    })
    data = await response.json()
  } catch {
    throw new AuthError('unavailable')
  }
  if (!response.ok) throw new AuthError(data.error_code)
  return data
}

export const getWorkplace = () => call('GET', '/workplace')
export const activate = (key, name) => call('POST', '/activate', { key, name })
export const createFirstAdmin = async (admin) => (await call('POST', '/first-admin', admin)).user
export const login = async (email, password) => (await call('POST', '/login', { email, password })).user
export const refresh = async () => (await call('POST', '/refresh')).user
export const changePassword = async (current_password, new_password) =>
  (await call('POST', '/password', { current_password, new_password })).user
export const logout = () => call('POST', '/logout')

// Dieselben Regeln wie im auth-api, damit die Meldung sofort und auf Deutsch kommt.
export function passwordProblem(password, repeated, email) {
  if (password.length < 10 || password.length > 128) return 'Das Passwort muss 10 bis 128 Zeichen lang sein.'
  if (new Set(password).size < 5) return 'Das Passwort muss mindestens 5 verschiedene Zeichen enthalten.'
  if (email && password.trim().toLowerCase() === email.trim().toLowerCase())
    return 'Das Passwort darf nicht die E-Mail-Adresse sein.'
  if (password !== repeated) return 'Die beiden Passwörter sind nicht gleich.'
  return null
}

// "k7m4p9xq2r" -> "K7M4P-9XQ2R"
export function formatKey(entered) {
  const characters = entered.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20)
  return (characters.match(/.{1,5}/g) || []).join('-')
}
