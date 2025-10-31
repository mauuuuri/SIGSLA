import React, { createContext, useContext, useState } from 'react'

type SimpleUser = {
  id: string
  email: string
}

export type Usuario = {
  id: string
  user_id: string
  email: string
  nombre?: string
  rol: 'admin' | 'operaciones' | 'finanzas' | 'logistica' | 'gerencia'
  departamento?: string
  activo: boolean
  created_at: string
  updated_at: string
}

interface AuthContextType {
  user: SimpleUser | null
  usuario: Usuario | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Usuario de prueba
const TEST_USER = {
  email: 'admin@sigsla.com',
  password: 'admin123'
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SimpleUser | null>(null)
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [loading, setLoading] = useState(false)

  const signIn = async (email: string, password: string) => {
    setLoading(true)
    
    // Simular delay de autenticación
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    if (email === TEST_USER.email && password === TEST_USER.password) {
      const newUser = { id: '1', email }
      const newUsuario: Usuario = {
        id: '1',
        user_id: '1',
        email,
        nombre: 'Administrador',
        rol: 'admin',
        departamento: 'admin',
        activo: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      
      setUser(newUser)
      setUsuario(newUsuario)
    } else {
      throw new Error('Credenciales inválidas')
    }
    
    setLoading(false)
  }

  const signOut = async () => {
    setUser(null)
    setUsuario(null)
  }

  const value = {
    user,
    usuario,
    loading,
    signIn,
    signOut,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}