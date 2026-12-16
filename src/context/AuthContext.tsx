import { createContext, useContext, useState } from 'react'
import { clearSession, getSession, setSession, type AuthSession } from '@/utils/auth'

interface AuthContextValue {
  session: AuthSession | null
  login: (session: AuthSession) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSessionState] = useState<AuthSession | null>(() => getSession())

  const login = (next: AuthSession) => {
    setSession(next)
    setSessionState(next)
  }

  const logout = () => {
    clearSession()
    setSessionState(null)
  }

  return <AuthContext.Provider value={{ session, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
