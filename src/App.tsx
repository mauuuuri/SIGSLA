import React, { useState } from 'react'
import LoginSIGSLA from './components/LoginSIGSLA'
import AdminTIDashboard from './components/AdminTIDashboard'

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

  const handleLogin = (email: string) => {
    setUser(email)
  }

  const handleLogout = () => {
    setUser(null)
  }

  if (user) {
    // Si el usuario es admin, mostrar el dashboard completo
    if (user === 'jared.smith.acosta@gmail.com' || user.includes('admin')) {
      return <AdminTIDashboard user={user} onLogout={handleLogout} />
    }
    // Para otros usuarios, mostrar dashboard simple
    return <DashboardPage user={user} onLogout={handleLogout} />
  }

  return <LoginSIGSLA onLogin={handleLogin} />
}