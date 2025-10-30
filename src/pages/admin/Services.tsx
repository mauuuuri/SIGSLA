import { useState } from 'react'
import { Button } from '../../components/Button'
import { Table } from '../../components/Table'
import { Modal } from '../../components/Modal'

export const AdminServices = () => {
  const [showModal, setShowModal] = useState(false)
  
  const services = [
    { id: 1, name: 'ERP Finanzas', department: 'Finanzas', sla_target: '99%', status: 'Activo', availability: '98.2%' },
    { id: 2, name: 'Sistema Logística', department: 'Logística', sla_target: '98%', status: 'Activo', availability: '99.1%' },
    { id: 3, name: 'Portal Operaciones', department: 'Operaciones', sla_target: '97%', status: 'Inactivo', availability: '95.8%' }
  ]

  const headers = ['ID', 'Servicio', 'Departamento', 'SLA Objetivo', 'Disponibilidad', 'Estado', 'Acciones']
  
  const servicesWithActions = services.map(service => ({
    ...service,
    actions: (
      <div className="space-x-2">
        <Button variant="secondary" className="text-xs px-2 py-1">Editar</Button>
        <Button variant="primary" className="text-xs px-2 py-1 bg-green-600 hover:bg-green-700">
          Configurar SLA
        </Button>
      </div>
    )
  }))

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Gestión de Servicios ERP</h1>
        <Button onClick={() => setShowModal(true)}>+ Nuevo Servicio</Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold text-green-600">Servicios Activos</h3>
          <p className="text-2xl font-bold">22</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold text-red-600">Servicios Críticos</h3>
          <p className="text-2xl font-bold">3</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold text-blue-600">SLA Promedio</h3>
          <p className="text-2xl font-bold">97.7%</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b">
          <div className="flex space-x-4">
            <input 
              type="text" 
              placeholder="Buscar servicio..." 
              className="flex-1 px-3 py-2 border rounded"
            />
            <select className="px-3 py-2 border rounded">
              <option>Todos los departamentos</option>
              <option>Finanzas</option>
              <option>Logística</option>
              <option>Operaciones</option>
            </select>
          </div>
        </div>
        
        <Table headers={headers} data={servicesWithActions} />
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Crear Servicio">
        <form className="space-y-4">
          <input type="text" placeholder="Nombre del servicio" className="w-full px-3 py-2 border rounded" />
          <select className="w-full px-3 py-2 border rounded">
            <option>Seleccionar departamento</option>
            <option>Finanzas</option>
            <option>Logística</option>
            <option>Operaciones</option>
          </select>
          <input type="number" placeholder="SLA Objetivo (%)" className="w-full px-3 py-2 border rounded" />
          <textarea placeholder="Descripción del servicio" className="w-full px-3 py-2 border rounded h-20"></textarea>
          <div className="flex space-x-2">
            <Button className="flex-1">Crear Servicio</Button>
            <Button variant="secondary" onClick={() => setShowModal(false)} className="flex-1">
              Cancelar
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}