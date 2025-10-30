import { useState } from 'react'
import { Button } from '../../components/Button'
import { Table } from '../../components/Table'
import { Modal } from '../../components/Modal'

export const AdminUsers = () => {
  const [showModal, setShowModal] = useState(false)
  
  const users = [
    { id: 1, name: 'Juan Pérez', email: 'juan@empresa.com', role: 'admin', status: 'Activo' },
    { id: 2, name: 'María García', email: 'maria@empresa.com', role: 'operations', status: 'Activo' },
    { id: 3, name: 'Carlos López', email: 'carlos@empresa.com', role: 'finance', status: 'Inactivo' }
  ]

  const headers = ['ID', 'Nombre', 'Email', 'Rol', 'Estado', 'Acciones']
  
  const usersWithActions = users.map(user => ({
    ...user,
    actions: (
      <div className="space-x-2">
        <Button variant="secondary" className="text-xs px-2 py-1">Editar</Button>
        <Button variant="primary" className="text-xs px-2 py-1 bg-red-600 hover:bg-red-700">
          {user.status === 'Activo' ? 'Desactivar' : 'Activar'}
        </Button>
      </div>
    )
  }))

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Gestión de Usuarios</h1>
        <Button onClick={() => setShowModal(true)}>+ Nuevo Usuario</Button>
      </div>
      
      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b">
          <div className="flex space-x-4">
            <input 
              type="text" 
              placeholder="Buscar por nombre o email..." 
              className="flex-1 px-3 py-2 border rounded"
            />
            <select className="px-3 py-2 border rounded">
              <option>Todos los roles</option>
              <option>admin</option>
              <option>operations</option>
              <option>finance</option>
              <option>logistics</option>
              <option>executive</option>
            </select>
          </div>
        </div>
        
        <Table headers={headers} data={usersWithActions} />
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Crear Usuario">
        <form className="space-y-4">
          <input type="text" placeholder="Nombre completo" className="w-full px-3 py-2 border rounded" />
          <input type="email" placeholder="Email" className="w-full px-3 py-2 border rounded" />
          <select className="w-full px-3 py-2 border rounded">
            <option>Seleccionar rol</option>
            <option value="admin">Administrador</option>
            <option value="operations">Operaciones</option>
            <option value="finance">Finanzas</option>
            <option value="logistics">Logística</option>
            <option value="executive">Gerencia</option>
          </select>
          <div className="flex space-x-2">
            <Button className="flex-1">Crear Usuario</Button>
            <Button variant="secondary" onClick={() => setShowModal(false)} className="flex-1">
              Cancelar
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}