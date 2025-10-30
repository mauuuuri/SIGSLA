import { Outlet } from 'react-router-dom'

export const OperationsLayout = () => {
  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-green-600 text-white p-4">
        <h1 className="text-xl font-bold">SIGSLA - Operaciones TI</h1>
      </nav>
      <div className="flex">
        <aside className="w-64 bg-white shadow-md min-h-screen p-4">
          <ul className="space-y-2">
            <li><a href="/operations/dashboard" className="block p-2 hover:bg-gray-100 rounded">Dashboard</a></li>
            <li><a href="/operations/incidents" className="block p-2 hover:bg-gray-100 rounded">Incidentes</a></li>
            <li><a href="/operations/metrics" className="block p-2 hover:bg-gray-100 rounded">Métricas</a></li>
            <li><a href="/operations/mitigations" className="block p-2 hover:bg-gray-100 rounded">Mitigaciones</a></li>
            <li><a href="/operations/reports" className="block p-2 hover:bg-gray-100 rounded">Reportes</a></li>
          </ul>
        </aside>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}