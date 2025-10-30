import { Outlet } from 'react-router-dom'

export const LogisticsLayout = () => {
  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-orange-600 text-white p-4">
        <h1 className="text-xl font-bold">SIGSLA - Logística</h1>
      </nav>
      <div className="flex">
        <aside className="w-64 bg-white shadow-md min-h-screen p-4">
          <ul className="space-y-2">
            <li><a href="/logistics/dashboard" className="block p-2 hover:bg-gray-100 rounded">Dashboard</a></li>
            <li><a href="/logistics/erp-status" className="block p-2 hover:bg-gray-100 rounded">Estado ERP</a></li>
            <li><a href="/logistics/services" className="block p-2 hover:bg-gray-100 rounded">Servicios</a></li>
            <li><a href="/logistics/claims" className="block p-2 hover:bg-gray-100 rounded">Reclamos</a></li>
            <li><a href="/logistics/history" className="block p-2 hover:bg-gray-100 rounded">Históricos</a></li>
          </ul>
        </aside>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}