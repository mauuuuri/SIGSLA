import { Incidente } from '../types/database'
import { Badge } from './Badge'
import dayjs from 'dayjs'
import 'dayjs/locale/es'

dayjs.locale('es')

interface IncidentTableProps {
  incidentes: Incidente[]
}

export default function IncidentTable({ incidentes }: IncidentTableProps) {
  const getSeverityColor = (severidad: string) => {
    return severidad === 'S1' ? 'red' : 'yellow'
  }

  const getStatusColor = (estado: string) => {
    switch (estado) {
      case 'abierto': return 'red'
      case 'en_progreso': return 'yellow'
      case 'mitigado': return 'blue'
      case 'cerrado': return 'green'
      default: return 'gray'
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Incidentes Recientes</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Servicio
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Severidad
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estado
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Descripción
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Fecha
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Duración
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {incidentes.map((incidente) => (
              <tr key={incidente.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {(incidente as any).servicios_erp?.nombre || 'N/A'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <Badge color={getSeverityColor(incidente.severidad)} size="sm">
                    {incidente.severidad}
                  </Badge>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <Badge color={getStatusColor(incidente.estado)} size="sm">
                    {incidente.estado.replace('_', ' ')}
                  </Badge>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                  {incidente.descripcion}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {dayjs(incidente.tiempo_deteccion).format('DD/MM/YYYY HH:mm')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {incidente.duracion_minutos 
                    ? `${Math.round(incidente.duracion_minutos)} min`
                    : incidente.estado === 'cerrado' ? 'N/A' : 'En curso'
                  }
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {incidentes.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No hay incidentes recientes
          </div>
        )}
      </div>
    </div>
  )
}