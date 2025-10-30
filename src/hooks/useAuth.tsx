import { useEffect } from 'react'
import { useAuthStore } from '../store/authStore'
import { supabase } from '../services/supabaseClient'

export const useAuth = () => {
  const { checkAuth, logout } = useAuthStore()

  useEffect(() => {
    // Verificar autenticación inicial
    checkAuth()

    // Escuchar cambios de autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session) {
          await checkAuth()
        } else if (event === 'SIGNED_OUT') {
          logout()
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [checkAuth, logout])
}