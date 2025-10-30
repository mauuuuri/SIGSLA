export const Home = () => {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">SIGSLA</h1>
        <p className="text-gray-600 mb-6">Sistema Interno de Gestión de Acuerdos de Nivel de Servicio</p>
        <div className="space-y-2">
          <a href="/admin/dashboard" className="block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Administrador
          </a>
          <a href="/operations/dashboard" className="block bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
            Operaciones
          </a>
          <a href="/finance/dashboard" className="block bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700">
            Finanzas
          </a>
        </div>
      </div>
    </div>
  )
}