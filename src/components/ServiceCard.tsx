import { ServicioConSLA } from '../services/dashboardService'
import { Badge } from './Badge'

interface ServiceCardProps {
  servicio: ServicioConSLA
}

export default function ServiceCard({ servicio }: ServiceCardProps) {
  const getStatusColor = (estado: string) => {
    switch (estado) {
      case 'operativo': return 'green'
      case 'degradado': return 'yellow'
      case 'caido': return 'red'
      default: return 'gray'
    }
  }

  const getAvailabilityColor = (pct: number) => {
    if (pct >= 99) return 'text-green-600'
    if (pct >= 95) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{servicio.nombre}</h3>
          <p className="text-sm text-gray-500 capitalize">{servicio.departamento}</p>
        </div>
        <Badge color={getStatusColor(servicio.estado)} size="sm">
          {servicio.estado}
        </Badge>
      </div>

      {servicio.descripcion && (
        <p className="text-sm text-gray-600 mb-4">{servicio.descripcion}</p>
      )}

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-gray-500">Disponibilidad</span>
          <p className={`font-semibold ${getAvailabilityColor(servicio.disponibilidad_pct || 0)}`}>
            {servicio.disponibilidad_pct?.toFixed(1)}%
          </p>
        </div>
        <div>
          <span className="text-gray-500">Incidentes (mes)</span>
          <p className="font-semibold text-gray-900">{servicio.incidentes_mes}</p>
        </div>
      </div>
    </div>
  )
}