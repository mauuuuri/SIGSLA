import { Outlet } from 'react-router-dom'

export const FinanceLayout = () => {
  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-purple-600 text-white p-4">
        <h1 className="text-xl font-bold">SIGSLA - Finanzas</h1>
      </nav>
      <div className="flex">
        <aside className="w-64 bg-white shadow-md min-h-screen p-4">
          <ul className="space-y-2">
            <li><a href="/finance/dashboard" className="block p-2 hover:bg-gray-100 rounded">Dashboard</a></li>
            <li><a href="/finance/erp-status" className="block p-2 hover:bg-gray-100 rounded">Estado ERP</a></li>
            <li><a href="/finance/indicators" className="block p-2 hover:bg-gray-100 rounded">Indicadores</a></li>
            <li><a href="/finance/claims" className="block p-2 hover:bg-gray-100 rounded">Reclamos</a></li>
            <li><a href="/finance/history" className="block p-2 hover:bg-gray-100 rounded">Históricos</a></li>
          </ul>
        </aside>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}