export interface AuthSession {
  id: string
  email: string
  full_name: string
  is_admin: boolean
}

const KEY = 'ems_session'

export function getSession(): AuthSession | null {
  const raw = localStorage.getItem(KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as AuthSession
  } catch {
    localStorage.removeItem(KEY)
    return null
  }
}

export function setSession(session: AuthSession) {
  localStorage.setItem(KEY, JSON.stringify(session))
}

export function clearSession() {
  localStorage.removeItem(KEY)
}
