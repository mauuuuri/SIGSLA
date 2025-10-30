import { Button } from '../../components/Button'

export const AdminKPIs = () => {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">KPIs y Reportes</h1>
        <div className="space-x-2">
          <Button variant="secondary">📊 Exportar PDF</Button>
          <Button>📈 Exportar Excel</Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2 text-blue-600">Disponibilidad Global</h3>
          <p className="text-3xl font-bold text-blue-600">98.7%</p>
          <p className="text-sm text-gray-500">Meta: 99%</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2 text-green-600">MTTR Promedio</h3>
          <p className="text-3xl font-bold text-green-600">2.3h</p>
          <p className="text-sm text-gray-500">Meta: 2h</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2 text-orange-600">P95 Tiempo Respuesta</h3>
          <p className="text-3xl font-bold text-orange-600">1.8s</p>
          <p className="text-sm text-gray-500">Meta: 2s</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2 text-red-600">Incidentes/Mes</h3>
          <p className="text-3xl font-bold text-red-600">12</p>
          <p className="text-sm text-gray-500">-20% vs mes anterior</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Desempeño por Departamento</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span>Finanzas</span>
              <div className="flex items-center space-x-2">
                <div className="w-32 bg-gray-200 rounded-full h-2">
                  <div className="bg-red-500 h-2 rounded-full" style={{width: '95%'}}></div>
                </div>
                <span className="text-sm font-medium">95.2%</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span>Logística</span>
              <div className="flex items-center space-x-2">
                <div className="w-32 bg-gray-200 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full" style={{width: '99%'}}></div>
                </div>
                <span className="text-sm font-medium">99.1%</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span>Operaciones</span>
              <div className="flex items-center space-x-2">
                <div className="w-32 bg-gray-200 rounded-full h-2">
                  <div className="bg-yellow-500 h-2 rounded-full" style={{width: '97%'}}></div>
                </div>
                <span className="text-sm font-medium">97.8%</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Tendencia de Incidentes</h3>
          <div className="h-48 bg-gray-100 rounded flex items-center justify-center">
            <p className="text-gray-500">📈 Gráfico de tendencias (Recharts)</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Reportes Detallados</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer">
            <h4 className="font-medium">📊 Reporte Mensual SLA</h4>
            <p className="text-sm text-gray-600">Cumplimiento por servicio y departamento</p>
          </div>
          <div className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer">
            <h4 className="font-medium">⚠️ Análisis de Incidentes</h4>
            <p className="text-sm text-gray-600">Causas raíz y patrones identificados</p>
          </div>
          <div className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer">
            <h4 className="font-medium">💰 Impacto Financiero</h4>
            <p className="text-sm text-gray-600">Costos por indisponibilidad y sanciones</p>
          </div>
        </div>
      </div>
    </div>
  )
}