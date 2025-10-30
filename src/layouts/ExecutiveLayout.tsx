import { Outlet } from 'react-router-dom'

export const ExecutiveLayout = () => {
  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-gray-800 text-white p-4">
        <h1 className="text-xl font-bold">SIGSLA - Gerencia / CIO</h1>
      </nav>
      <div className="flex">
        <aside className="w-64 bg-white shadow-md min-h-screen p-4">
          <ul className="space-y-2">
            <li><a href="/executive/dashboard" className="block p-2 hover:bg-gray-100 rounded">Dashboard</a></li>
            <li><a href="/executive/kpis" className="block p-2 hover:bg-gray-100 rounded">KPIs</a></li>
            <li><a href="/executive/approvals" className="block p-2 hover:bg-gray-100 rounded">Aprobaciones</a></li>
            <li><a href="/executive/improvement-plans" className="block p-2 hover:bg-gray-100 rounded">Planes Mejora</a></li>
            <li><a href="/executive/reports" className="block p-2 hover:bg-gray-100 rounded">Reportes</a></li>
          </ul>
        </aside>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}