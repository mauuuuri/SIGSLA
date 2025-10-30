import { Outlet, useLocation, Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export const AdminLayout = () => {
  const { user, logout } = useAuthStore()
  const location = useLocation()

  const menuItems = [
    { path: '/admin/dashboard', label: 'Dashboard' },
    { path: '/admin/users', label: 'Usuarios' },
    { path: '/admin/services', label: 'Servicios' },
    { path: '/admin/incidents', label: 'Incidentes' },
    { path: '/admin/kpis', label: 'KPIs/Reportes' }
  ]

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-600 text-white p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">SIGSLA - Administrador TI</h1>
        <div className="flex items-center space-x-4">
          <span className="bg-red-500 px-2 py-1 rounded text-sm">🔔 3 Críticos</span>
          <span>{user?.name || 'Admin'}</span>
          <button onClick={logout} className="bg-blue-700 px-3 py-1 rounded hover:bg-blue-800">
            Salir
          </button>
        </div>
      </nav>
      
      <div className="flex">
        <aside className="w-64 bg-white shadow-md min-h-screen p-4">
          <nav className="space-y-2">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`block p-3 rounded transition-colors ${
                    isActive 
                      ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-500' 
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </aside>
        
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}