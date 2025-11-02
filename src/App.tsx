import React, { useState, useEffect } from 'react'
import LoginSIGSLA from './components/LoginSIGSLA'
import AdminTIDashboard from './components/AdminTIDashboard'
import OperacionesTIDashboard from './components/OperacionesTIDashboard'
import FinanzasDashboard from './components/FinanzasDashboard'
import LogisticaDashboard from './components/LogisticaDashboard'
import GerenciaDashboard from './components/GerenciaDashboard'
import { supabase } from './utils/supabase'

// Componente de Dashboard simple
function DashboardPage({ user, onLogout }: { user: string, onLogout: () => void }) {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <nav style={{ backgroundColor: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderBottom: '1px solid #e5e7eb' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', height: '64px', alignItems: 'center' }}>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>SIGSLA</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>{user}</span>
              <button
                onClick={onLogout}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontSize: '0.875rem'
                }}
              >
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
        <h2 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '2rem' }}>
          Bienvenido al Sistema SIGSLA
        </h2>
        
        <div style={{ backgroundColor: '#dbeafe', border: '1px solid #93c5fd', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center', marginBottom: '2rem' }}>
          <p style={{ color: '#1e40af', margin: 0 }}>
            ✅ Sistema funcionando correctamente - Versión simplificada
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
          <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0 0 0.5rem 0' }}>Servicios Activos</h3>
            <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2563eb', margin: 0 }}>12</p>
          </div>
          <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0 0 0.5rem 0' }}>Disponibilidad</h3>
            <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981', margin: 0 }}>99.2%</p>
          </div>
        </div>
      </main>
    </div>
  )
}

// App principal
export default function App() {
  const [user, setUser] = useState<string | null>(null)
  const [userRole, setUserRole] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleLogin = async (email: string) => {
    setUser(email)
    setLoading(true)
    
    try {
      // Obtener el rol del usuario desde la base de datos
      const { data: userData, error } = await supabase
        .from('usuarios')
        .select('rol')
        .eq('email', email)
        .single()
      
      if (userData) {
        setUserRole(userData.rol)
      } else {
        // Si no se encuentra en la BD, asumir rol por email
        if (email === 'jared.smith.acosta@gmail.com') {
          setUserRole('admin')
        } else {
          setUserRole('operaciones')
        }
      }
    } catch (error) {
      console.error('Error getting user role:', error)
      setUserRole('operaciones') // Rol por defecto
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    setUser(null)
    setUserRole(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    )
  }

  if (user && userRole) {
    // Mostrar dashboard según el rol
    if (userRole === 'admin') {
      return <AdminTIDashboard user={user} onLogout={handleLogout} />
    } else if (userRole === 'operaciones') {
      return <OperacionesTIDashboard user={user} onLogout={handleLogout} />
    } else if (userRole === 'finanzas') {
      return <FinanzasDashboard user={user} onLogout={handleLogout} />
    } else if (userRole === 'logistica') {
      return <LogisticaDashboard user={user} onLogout={handleLogout} />
    } else if (userRole === 'gerencia') {
      return <GerenciaDashboard user={user} onLogout={handleLogout} />
    } else {
      // Para otros roles no definidos, mostrar dashboard simple
      return <DashboardPage user={user} onLogout={handleLogout} />
    }
  }

  return <LoginSIGSLA onLogin={handleLogin} />
}