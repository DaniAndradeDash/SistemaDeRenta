'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { isAuthenticated, setAuthenticated as setAuthStorage } from '@/lib/storage'
import { initializeData } from '@/lib/initialData'

interface AuthContextType {
  isAuthenticated: boolean
  login: (email: string, password: string) => boolean
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authenticated, setAuthenticated] = useState(false)
  const router = useRouter()

  useEffect(() => {
    initializeData()
    setAuthenticated(isAuthenticated())
  }, [])

  const login = (email: string, password: string): boolean => {
    if (email === 'admin@equippro.com' && password === 'admin123') {
      setAuthenticated(true)
      setAuthStorage(true)
      return true
    }
    return false
  }

  const logout = () => {
    setAuthenticated(false)
    setAuthStorage(false)
    router.push('/login')
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated: authenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
