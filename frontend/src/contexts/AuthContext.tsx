import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import type { AuthUser } from "@/lib/api"
import {
  apiGetMe,
  apiGoogleLogin,
  apiLogin,
  apiRegister,
  ApiError,
  setToken,
} from "@/lib/api"

const TOKEN_KEY = "paperflow.token"

interface AuthState {
  user: AuthUser | null
  loading: boolean
  error: string | null
  login: (email: string, password: string) => Promise<void>
  loginWithGoogle: (credential: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
  clearError: () => void
}

const AuthContext = createContext<AuthState | null>(null)

function readToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

function writeToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token)
    } else {
      localStorage.removeItem(TOKEN_KEY)
    }
  } catch {
    // storage unavailable
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const stored = readToken()
    if (!stored) {
      setLoading(false)
      return
    }
    setToken(stored)
    apiGetMe()
      .then(({ user: me }) => setUser(me))
      .catch(() => {
        setToken(null)
        writeToken(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    setError(null)
    try {
      const { user: u, token } = await apiLogin(email, password)
      setToken(token)
      writeToken(token)
      setUser(u)
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Unable to connect to server"
      setError(message)
      throw err
    }
  }, [])

  const loginWithGoogle = useCallback(async (credential: string) => {
    setError(null)
    try {
      const { user: u, token } = await apiGoogleLogin(credential)
      setToken(token)
      writeToken(token)
      setUser(u)
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Unable to connect to server"
      setError(message)
      throw err
    }
  }, [])

  const register = useCallback(async (name: string, email: string, password: string) => {
    setError(null)
    try {
      const { user: u, token } = await apiRegister(name, email, password)
      setToken(token)
      writeToken(token)
      setUser(u)
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Unable to connect to server"
      setError(message)
      throw err
    }
  }, [])

  const logout = useCallback(() => {
    setToken(null)
    writeToken(null)
    setUser(null)
  }, [])

  const clearError = useCallback(() => setError(null), [])

  const value = useMemo(
    () => ({ user, loading, error, login, loginWithGoogle, register, logout, clearError }),
    [user, loading, error, login, loginWithGoogle, register, logout, clearError],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
