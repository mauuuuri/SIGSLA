import { useState } from 'react'
import { createSampleData } from '../services/sampleData'
import { Database, Plus, Trash2 } from 'lucide-react'

export default function AdminPanel() {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleCreateSampleData = async () => {
    setLoading(true)
    setMessage('')
    
    try {
      await createSampleData()
      setMessage('Datos de ejemplo creados exitosamente')
    } catch (error) {
      setMessage('Error al crear datos de ejemplo')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center mb-4">
        <Database className="w-5 h-5 text-blue-600 mr-2" />
        <h3 className="text-lg font-semibold text-gray-900">Panel de Administración</h3>
      </div>
      
      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <h4 className="font-medium text-gray-900">Datos de Ejemplo</h4>
            <p className="text-sm text-gray-600">Crear servicios e incidentes de prueba</p>
          </div>
          <button
            onClick={handleCreateSampleData}
            disabled={loading}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
            ) : (
              <Plus className="w-4 h-4 mr-2" />
            )}
            Crear Datos
          </button>
        </div>
        
        {message && (
          <div className={`p-3 rounded-lg text-sm ${
            message.includes('Error') 
              ? 'bg-red-50 text-red-700 border border-red-200' 
              : 'bg-green-50 text-green-700 border border-green-200'
          }`}>
            {message}
          </div>
        )}
      </div>
    </div>
  )
}