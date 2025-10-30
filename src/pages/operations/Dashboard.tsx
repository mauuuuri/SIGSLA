export const OperationsDashboard = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard Operaciones</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Incidentes Abiertos</h3>
          <p className="text-3xl font-bold text-red-600">5</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Tiempo Promedio</h3>
          <p className="text-3xl font-bold text-blue-600">2.5h</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">SLA Cumplido</h3>
          <p className="text-3xl font-bold text-green-600">95%</p>
        </div>
      </div>
    </div>
  )
}