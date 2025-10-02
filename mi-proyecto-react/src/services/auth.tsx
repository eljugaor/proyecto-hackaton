import React, { createContext, useContext, useState, useEffect } from 'react'

type User = { email: string } | null

type AuthContextType = {
  user: User
  token: string | null
  loginStatic: () => Promise<void>
  loginDynamic: (creds: { email: string; password: string }) => Promise<boolean>
  registerLocal: (email: string, password: string) => Promise<boolean>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(() => {
    const s = localStorage.getItem('user')
    return s ? JSON.parse(s) : null
  })
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'))

  useEffect(() => {
    localStorage.setItem('user', JSON.stringify(user))
  }, [user])
  useEffect(() => {
    if (token) localStorage.setItem('token', token)
    else localStorage.removeItem('token')
  }, [token])

  async function loginStatic() {
    // Credenciales estáticas para demo
    const demoUser = { email: 'demo@example.com' }
    setUser(demoUser)
    setToken('static-demo-token')
  }

  // helper: sha256 hex
  async function sha256Hex(str: string) {
    const enc = new TextEncoder()
    const data = enc.encode(str)
    const hash = await crypto.subtle.digest('SHA-256', data)
    return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('')
  }

  function getLocalUsers(): Array<{ email: string; passwordHash: string }> {
    try {
      const s = localStorage.getItem('localUsers')
      return s ? JSON.parse(s) : []
    } catch {
      return []
    }
  }

  function saveLocalUser(userRec: { email: string; passwordHash: string }) {
    const arr = getLocalUsers()
    const exists = arr.find(u => u.email === userRec.email)
    if (exists) {
      // replace
      const next = arr.map(u => u.email === userRec.email ? userRec : u)
      localStorage.setItem('localUsers', JSON.stringify(next))
    } else {
      arr.push(userRec)
      localStorage.setItem('localUsers', JSON.stringify(arr))
    }
  }

  async function registerLocal(email: string, password: string) {
    const hash = await sha256Hex(password)
    saveLocalUser({ email, passwordHash: hash })
    return true
  }

  async function loginDynamic(creds: { email: string; password: string }) {
    try {
      const res = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(creds) })
      const text = await res.text()
      if (!res.ok) {
        // if server responded 4xx, surface message
        throw new Error(text || 'Login failed')
      }
      let json: any
      try { json = JSON.parse(text) } catch { json = { token: text } }
      setUser({ email: creds.email })
      setToken(json.token)
      return true
    } catch (err: any) {
      // network or server not reachable -> attempt local fallback
      try {
        const hash = await sha256Hex(creds.password)
        const local = getLocalUsers().find(u => u.email === creds.email && u.passwordHash === hash)
        if (local) {
          setUser({ email: creds.email })
          setToken('local-' + hash)
          return true
        }
      } catch (_) {}
      // rethrow original error for UI
      throw err
    }
  }

  function logout() {
    setUser(null)
    setToken(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, loginStatic, loginDynamic, registerLocal, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
