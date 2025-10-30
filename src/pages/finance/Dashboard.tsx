export const FinanceDashboard = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard Finanzas</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Estado ERP</h3>
          <p className="text-3xl font-bold text-green-600">Activo</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Reclamos S2</h3>
          <p className="text-3xl font-bold text-orange-600">2</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Disponibilidad</h3>
          <p className="text-3xl font-bold text-blue-600">99.2%</p>
        </div>
      </div>
    </div>
  )
}