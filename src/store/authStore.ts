import { create } from 'zustand'
import { User } from '../types'
import { authService } from '../services/authService'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  login: (user: User) => void
  logout: () => Promise<void>
  checkAuth: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  
  login: (user) => set({ user, isAuthenticated: true }),
  
  logout: async () => {
    try {
      await authService.signOut()
      set({ user: null, isAuthenticated: false })
    } catch (error) {
      console.error('Error al cerrar sesión:', error)
    }
  },
  
  checkAuth: async () => {
    try {
      const user = await authService.getCurrentUser()
      if (user) {
        const profile = await authService.getUserProfile(user.id)
        const userData = {
          id: user.id,
          email: user.email || '',
          name: profile.name || user.email?.split('@')[0] || 'Usuario',
          role: profile.role || 'admin',
          created_at: user.created_at
        }
        set({ user: userData, isAuthenticated: true })
      } else {
        set({ user: null, isAuthenticated: false })
      }
    } catch (error) {
      set({ user: null, isAuthenticated: false })
    }
  }
}))