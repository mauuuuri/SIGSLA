import { useState } from 'react'
import { Button } from '../../components/Button'
import { Table } from '../../components/Table'
import { Modal } from '../../components/Modal'

export const AdminIncidents = () => {
  const [showModal, setShowModal] = useState(false)
  
  const incidents = [
    { 
      id: 'INC-001', 
      service: 'ERP Finanzas', 
      severity: 'S1', 
      description: 'Sistema completamente inaccesible',
      status: 'Abierto',
      created: '2024-01-15 14:30',
      assigned: 'Juan Pérez'
    },
    { 
      id: 'INC-002', 
      service: 'Sistema Logística', 
      severity: 'S2', 
      description: 'Lentitud en consultas',
      status: 'En Progreso',
      created: '2024-01-15 10:15',
      assigned: 'María García'
    }
  ]

  const headers = ['ID', 'Servicio', 'Severidad', 'Descripción', 'Estado', 'Asignado', 'Acciones']
  
  const incidentsWithActions = incidents.map(incident => ({
    ...incident,
    severity: (
      <span className={`px-2 py-1 rounded text-xs font-bold ${
        incident.severity === 'S1' ? 'bg-red-500 text-white' : 'bg-yellow-500 text-white'
      }`}>
        {incident.severity}
      </span>
    ),
    status: (
      <span className={`px-2 py-1 rounded text-xs ${
        incident.status === 'Abierto' ? 'bg-red-100 text-red-800' : 
        incident.status === 'En Progreso' ? 'bg-yellow-100 text-yellow-800' : 
        'bg-green-100 text-green-800'
      }`}>
        {incident.status}
      </span>
    ),
    actions: (
      <div className="space-x-2">
        <Button variant="secondary" className="text-xs px-2 py-1">Editar</Button>
        <Button variant="primary" className="text-xs px-2 py-1 bg-green-600 hover:bg-green-700">
          Resolver
        </Button>
      </div>
    )
  }))

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Gestión de Incidentes</h1>
        <Button onClick={() => setShowModal(true)}>+ Nuevo Incidente</Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold text-red-600">Críticos (S1)</h3>
          <p className="text-2xl font-bold">1</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold text-yellow-600">Altos (S2)</h3>
          <p className="text-2xl font-bold">2</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold text-blue-600">En Progreso</h3>
          <p className="text-2xl font-bold">1</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold text-green-600">Resueltos Hoy</h3>
          <p className="text-2xl font-bold">5</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b">
          <div className="flex space-x-4">
            <input 
              type="text" 
              placeholder="Buscar incidente..." 
              className="flex-1 px-3 py-2 border rounded"
            />
            <select className="px-3 py-2 border rounded">
              <option>Todas las severidades</option>
              <option>S1 - Crítico</option>
              <option>S2 - Alto</option>
            </select>
            <select className="px-3 py-2 border rounded">
              <option>Todos los estados</option>
              <option>Abierto</option>
              <option>En Progreso</option>
              <option>Resuelto</option>
            </select>
          </div>
        </div>
        
        <Table headers={headers} data={incidentsWithActions} />
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Crear Incidente">
        <form className="space-y-4">
          <select className="w-full px-3 py-2 border rounded">
            <option>Seleccionar servicio</option>
            <option>ERP Finanzas</option>
            <option>Sistema Logística</option>
            <option>Portal Operaciones</option>
          </select>
          <select className="w-full px-3 py-2 border rounded">
            <option>Seleccionar severidad</option>
            <option value="S1">S1 - Crítico</option>
            <option value="S2">S2 - Alto</option>
          </select>
          <textarea placeholder="Descripción del incidente" className="w-full px-3 py-2 border rounded h-20"></textarea>
          <select className="w-full px-3 py-2 border rounded">
            <option>Asignar responsable</option>
            <option>Juan Pérez</option>
            <option>María García</option>
            <option>Carlos López</option>
          </select>
          <div className="flex space-x-2">
            <Button className="flex-1">Crear Incidente</Button>
            <Button variant="secondary" onClick={() => setShowModal(false)} className="flex-1">
              Cancelar
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}