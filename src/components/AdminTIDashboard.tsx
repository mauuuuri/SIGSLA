import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Users, Shield, Activity, AlertCircle, 
  FileText, Settings, Menu, X, ChevronDown, Search,
  UserPlus, Edit, Trash2, Lock, Unlock, Mail, Download,
  Server, Database, Wifi, CheckCircle, XCircle, Clock,
  TrendingUp, Cpu, Zap, Bell, Plus, Filter, MoreVertical,
  LogOut
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { supabase } from '../utils/supabase';

interface AdminTIDashboardProps {
  user: string;
  onLogout: () => void;
}

export default function AdminTIDashboard({ user, onLogout }: AdminTIDashboardProps) {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [servicios, setServicios] = useState<any[]>([]);
  const [incidentes, setIncidentes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [notification, setNotification] = useState<{type: 'success' | 'error' | 'info', message: string} | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      console.log('Cargando datos...');
      
      // Cargar usuarios
      const { data: usuariosData, error: usuariosError } = await supabase
        .from('usuarios')
        .select('*')
        .order('creado_en', { ascending: false });
      
      if (usuariosError) {
        console.error('Error cargando usuarios:', usuariosError);
      } else {
        console.log('Usuarios cargados:', usuariosData?.length);
      }

      // Cargar servicios
      const { data: serviciosData, error: serviciosError } = await supabase
        .from('servicios_erp')
        .select('*')
        .order('creado_en', { ascending: false });
      
      if (serviciosError) {
        console.error('Error cargando servicios:', serviciosError);
      } else {
        console.log('Servicios cargados:', serviciosData?.length);
      }

      // Cargar incidentes (consulta simplificada)
      const { data: incidentesData, error: incidentesError } = await supabase
        .from('incidentes')
        .select('*')
        .order('creado_en', { ascending: false })
        .limit(10);
      
      if (incidentesError) {
        console.error('Error cargando incidentes:', incidentesError);
      } else {
        console.log('Incidentes cargados:', incidentesData?.length);
      }

      setUsuarios(usuariosData || []);
      setServicios(serviciosData || []);
      setIncidentes(incidentesData || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNewUser = () => {
    setModalType('newUser');
    setSelectedItem(null);
    setShowModal(true);
  };

  const handleEditUser = (usuario: any) => {
    setModalType('editUser');
    setSelectedItem(usuario);
    setShowModal(true);
  };

  const handleDeleteUser = async (userId: string) => {
    if (confirm('¿Estás seguro de eliminar este usuario?')) {
      try {
        await supabase.from('usuarios').delete().eq('user_id', userId);
        loadData();
        alert('Usuario eliminado correctamente');
      } catch (error) {
        alert('Error al eliminar usuario');
      }
    }
  };

  const handleToggleUserStatus = async (usuario: any) => {
    try {
      await supabase
        .from('usuarios')
        .update({ pendiente_activacion: !usuario.pendiente_activacion })
        .eq('user_id', usuario.user_id);
      loadData();
      alert('Estado actualizado correctamente');
    } catch (error) {
      alert('Error al actualizar estado');
    }
  };

  const handleNewService = () => {
    setModalType('newService');
    setSelectedItem(null);
    setShowModal(true);
  };

  const handleEditService = (servicio: any) => {
    setModalType('editService');
    setSelectedItem(servicio);
    setShowModal(true);
  };

  const handleToggleServiceStatus = async (servicio: any) => {
    const newStatus = servicio.estado === 'operativo' ? 'degradado' : 'operativo';
    try {
      await supabase
        .from('servicios_erp')
        .update({ estado: newStatus })
        .eq('id', servicio.id);
      loadData();
      alert('Estado del servicio actualizado');
    } catch (error) {
      alert('Error al actualizar servicio');
    }
  };

  const handleSendEmail = (email: string) => {
    showNotification('info', `📧 Enviando mensaje a: ${email}`);
  };

  const handleSaveModal = async () => {
    try {
      const modal = document.querySelector('.fixed.inset-0');
      if (!modal) return;
      
      if (modalType === 'editUser' && selectedItem) {
        const email = (modal.querySelector('input[type="email"]') as HTMLInputElement)?.value;
        const nombre = (modal.querySelector('input[type="text"]') as HTMLInputElement)?.value;
        const rol = (modal.querySelector('select') as HTMLSelectElement)?.value;
        
        const { error } = await supabase
          .from('usuarios')
          .update({ 
            email: email || selectedItem.email,
            nombre: nombre || selectedItem.nombre,
            rol: rol || selectedItem.rol
          })
          .eq('user_id', selectedItem.user_id);
        
        if (error) {
          console.error('Error updating user:', error);
          showNotification('error', '❌ Error al actualizar usuario: ' + error.message);
          return;
        }
        
        showNotification('success', '✅ Usuario actualizado correctamente');
        loadData();
        setShowModal(false);
      } else if (modalType === 'newUser') {
        const email = (modal.querySelector('input[type="email"]') as HTMLInputElement)?.value;
        const nombre = (modal.querySelector('input[type="text"]') as HTMLInputElement)?.value;
        const rol = (modal.querySelector('select') as HTMLSelectElement)?.value;
        
        if (!email || !nombre || !rol) {
          showNotification('error', '⚠️ Por favor completa todos los campos');
          return;
        }
        
        const { error } = await supabase
          .from('usuarios')
          .insert({ 
            email,
            nombre,
            rol,
            user_id: email,
            pendiente_activacion: false
          });
        
        if (error) {
          console.error('Error creating user:', error);
          showNotification('error', '❌ Error al crear usuario: ' + error.message);
          return;
        }
        
        showNotification('success', '✅ Usuario creado correctamente');
        loadData();
        setShowModal(false);
      } else {
        alert('Funcionalidad en desarrollo');
        setShowModal(false);
      }
    } catch (error) {
      console.error('Error:', error);
      showNotification('error', '❌ Error al guardar: ' + (error as Error).message);
    }
  };

  const handleExportData = () => {
    alert('Exportando datos...');
  };

  const handleFilter = () => {
    alert('Abriendo filtros...');
  };

  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  // Datos calculados para gráficos
  const usuariosData = [
    { name: 'Activos', value: usuarios.filter(u => !u.pendiente_activacion).length, color: '#3B82F6' },
    { name: 'Pendientes', value: usuarios.filter(u => u.pendiente_activacion).length, color: '#94A3B8' }
  ];

  const incidenciasData = [
    { mes: 'Oct', abiertas: incidentes.filter(i => i.estado === 'abierto').length, resueltas: incidentes.filter(i => i.estado === 'cerrado').length },
  ];

  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'usuarios', icon: Users, label: 'Usuarios' },
    { id: 'servicios', icon: Server, label: 'Servicios ERP' },
    { id: 'incidencias', icon: AlertCircle, label: 'Incidencias' },
    { id: 'reportes', icon: FileText, label: 'Reportes' },
    { id: 'configuracion', icon: Settings, label: 'Configuración' }
  ];

  // Dashboard Section
  const DashboardSection = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard Administrativo</h1>
        <button 
          onClick={loadData}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Activity className="w-4 h-4" />
          Recargar Datos
        </button>
      </div>
      
      {/* Estado de carga */}
      {loading && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-blue-800">Cargando datos del sistema...</p>
        </div>
      )}
      
      {/* Información de debug */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
        <p className="text-sm text-gray-600">
          Usuarios: {usuarios.length} | Servicios: {servicios.length} | Incidentes: {incidentes.length}
        </p>
      </div>

      {/* Métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard icon={Users} title="Usuarios Totales" value={usuarios.length.toString()} change="+0" color="blue" />
        <MetricCard icon={Server} title="Servicios ERP" value={servicios.length.toString()} change="+0" color="green" />
        <MetricCard icon={AlertCircle} title="Incidentes Abiertos" value={incidentes.filter(i => i.estado === 'abierto').length.toString()} change="0" color="red" />
        <MetricCard icon={TrendingUp} title="Disponibilidad" value="99.5%" change="+0.1%" color="green" />
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Usuarios */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Estado de Usuarios</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={usuariosData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label>
                {usuariosData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Servicios por departamento */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Servicios por Departamento</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Finanzas</span>
              <span className="font-semibold">{servicios.filter(s => s.departamento === 'finanzas').length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Logística</span>
              <span className="font-semibold">{servicios.filter(s => s.departamento === 'logistica').length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Incidentes recientes */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Incidentes Recientes</h3>
        <div className="space-y-3">
          {incidentes.slice(0, 5).map(inc => (
            <div key={inc.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-800">{inc.descripcion}</p>
                <p className="text-sm text-gray-500">
                  Servicio ID: {inc.servicio_id} - {inc.severidad} - {new Date(inc.creado_en).toLocaleDateString()}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                inc.estado === 'cerrado' ? 'bg-green-100 text-green-700' :
                inc.estado === 'en_progreso' ? 'bg-yellow-100 text-yellow-700' :
                'bg-red-100 text-red-700'
              }`}>
                {inc.estado}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Usuarios Section
  const UsuariosSection = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Gestión de Usuarios</h1>
        <button 
          onClick={handleNewUser}
          className="flex items-center gap-2 bg-gradient-to-r from-gray-600 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-gray-700 hover:to-blue-700 transition-all shadow-lg"
        >
          <UserPlus className="w-5 h-5" />
          Nuevo Usuario
        </button>
      </div>

      {/* Tabla de usuarios */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Usuario</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Email</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Rol</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Departamento</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Estado</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Creado</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map(usuario => (
              <tr key={usuario.user_id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                      {usuario.nombre ? usuario.nombre.split(' ').map((n: string) => n[0]).join('') : usuario.email[0].toUpperCase()}
                    </div>
                    <span className="text-gray-700 font-medium">{usuario.nombre || 'Sin nombre'}</span>
                  </div>
                </td>
                <td className="p-4 text-gray-600">{usuario.email}</td>
                <td className="p-4">
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                    {usuario.rol}
                  </span>
                </td>
                <td className="p-4 text-gray-600">{usuario.departamento || 'N/A'}</td>
                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    !usuario.pendiente_activacion 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {!usuario.pendiente_activacion ? 'Activo' : 'Pendiente'}
                  </span>
                </td>
                <td className="p-4 text-gray-600 text-sm">{new Date(usuario.creado_en).toLocaleDateString()}</td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleEditUser(usuario)}
                      className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Editar usuario"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteUser(usuario.user_id)}
                      className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
                      title="Eliminar usuario"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleToggleUserStatus(usuario)}
                      className="p-2 text-orange-600 hover:text-orange-800 hover:bg-orange-50 rounded-lg transition-colors"
                      title={!usuario.pendiente_activacion ? "Bloquear usuario" : "Activar usuario"}
                    >
                      {!usuario.pendiente_activacion ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                    </button>
                    <button 
                      onClick={() => handleSendEmail(usuario.email)}
                      className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-lg transition-colors"
                      title="Enviar mensaje"
                    >
                      <Mail className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // Servicios Section
  const ServiciosSection = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Servicios ERP</h1>
        <button 
          onClick={handleNewService}
          className="flex items-center gap-2 bg-gradient-to-r from-gray-600 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-gray-700 hover:to-blue-700 transition-all shadow-lg"
        >
          <Plus className="w-5 h-5" />
          Nuevo Servicio
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {servicios.map(servicio => (
          <div key={servicio.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">{servicio.nombre}</h3>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                servicio.estado === 'operativo' ? 'bg-green-100 text-green-700' :
                servicio.estado === 'degradado' ? 'bg-yellow-100 text-yellow-700' :
                'bg-red-100 text-red-700'
              }`}>
                {servicio.estado}
              </span>
            </div>
            <p className="text-gray-600 text-sm mb-4">{servicio.descripcion}</p>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Departamento: {servicio.departamento}</span>
              <button className="p-2 hover:bg-gray-100 text-gray-600 rounded-lg transition-colors">
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Incidencias Section
  const IncidenciasSection = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Gestión de Incidencias</h1>
        <button className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-orange-600 text-white px-4 py-2 rounded-lg hover:from-red-700 hover:to-orange-700 transition-all shadow-lg">
          <Plus className="w-5 h-5" />
          Nuevo Incidente
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">ID</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Descripción</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Severidad</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Estado</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Servicio</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Fecha</th>
            </tr>
          </thead>
          <tbody>
            {incidentes.map(incidente => (
              <tr key={incidente.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                <td className="p-4 font-mono text-sm">{incidente.id}</td>
                <td className="p-4">{incidente.descripcion}</td>
                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    incidente.severidad === 's1' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {incidente.severidad.toUpperCase()}
                  </span>
                </td>
                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    incidente.estado === 'cerrado' ? 'bg-green-100 text-green-700' :
                    incidente.estado === 'en_progreso' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {incidente.estado}
                  </span>
                </td>
                <td className="p-4 text-gray-600">{incidente.servicio_id}</td>
                <td className="p-4 text-gray-600 text-sm">{new Date(incidente.creado_en).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // Reportes Section
  const ReportesSection = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Reportes y Análisis</h1>
        <button className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg">
          <Download className="w-5 h-5" />
          Exportar Reporte
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Disponibilidad Mensual</h3>
          <div className="text-3xl font-bold text-green-600 mb-2">99.2%</div>
          <p className="text-gray-500 text-sm">Octubre 2024</p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Incidentes S1</h3>
          <div className="text-3xl font-bold text-red-600 mb-2">{incidentes.filter(i => i.severidad === 's1').length}</div>
          <p className="text-gray-500 text-sm">Este mes</p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Tiempo Promedio</h3>
          <div className="text-3xl font-bold text-blue-600 mb-2">2.4h</div>
          <p className="text-gray-500 text-sm">Resolución S1</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Reportes Disponibles</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left transition-colors">
            <div className="font-medium text-gray-800">Reporte SLA Mensual</div>
            <div className="text-sm text-gray-500">Cumplimiento de acuerdos por servicio</div>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left transition-colors">
            <div className="font-medium text-gray-800">Análisis de Incidentes</div>
            <div className="text-sm text-gray-500">Tendencias y patrones de incidencias</div>
          </button>
        </div>
      </div>
    </div>
  );

  // Configuración Section
  const ConfiguracionSection = () => (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Configuración del Sistema</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Configuración General</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nombre de la Organización</label>
              <input type="text" defaultValue="Comercializadora Global S.A." className="w-full p-3 border border-gray-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email de Notificaciones</label>
              <input type="email" defaultValue="admin@empresa.com" className="w-full p-3 border border-gray-200 rounded-lg" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Objetivos SLA</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Disponibilidad Objetivo (%)</label>
              <input type="number" defaultValue="99.5" step="0.1" className="w-full p-3 border border-gray-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tiempo Máximo S1 (horas)</label>
              <input type="number" defaultValue="4" className="w-full p-3 border border-gray-200 rounded-lg" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Ventanas Críticas</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
            <div>
              <div className="font-medium">Lunes a Viernes</div>
              <div className="text-sm text-gray-500">08:00 - 18:00</div>
            </div>
            <button className="text-blue-600 hover:text-blue-800">Editar</button>
          </div>
          <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
            <div>
              <div className="font-medium">Cierre Mensual</div>
              <div className="text-sm text-gray-500">Último día del mes: 06:00 - 12:00</div>
            </div>
            <button className="text-blue-600 hover:text-blue-800">Editar</button>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-gray-200 transition-all duration-300 flex flex-col`}>
        {/* Logo */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-blue-500 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            {sidebarOpen && (
              <div>
                <h2 className="font-bold text-gray-800">SIGSLA</h2>
                <p className="text-xs text-gray-500">Admin Panel</p>
              </div>
            )}
          </div>
        </div>

        {/* Menu */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeSection === item.id
                  ? 'bg-gradient-to-r from-gray-100 to-blue-50 text-blue-600 font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        {/* Toggle */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-4 border-t border-gray-200 hover:bg-gray-50 transition-colors"
        >
          {sidebarOpen ? <X className="w-5 h-5 mx-auto" /> : <Menu className="w-5 h-5 mx-auto" />}
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 p-6 sticky top-0 z-10">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {menuItems.find(item => item.id === activeSection)?.label}
              </h2>
              <p className="text-gray-500 text-sm">Panel de administración SIGSLA</p>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => alert('Notificaciones: 3 nuevas')}
                className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Notificaciones"
              >
                <Bell className="w-6 h-6 text-gray-600" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-800">Administrador</p>
                  <p className="text-xs text-gray-500">{user}</p>
                </div>
                <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-blue-500 rounded-full"></div>
                <button
                  onClick={onLogout}
                  className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                  title="Cerrar Sesión"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="p-6">
          {activeSection === 'dashboard' && <DashboardSection />}
          {activeSection === 'usuarios' && <UsuariosSection />}
          {activeSection === 'servicios' && <ServiciosSection />}
          {activeSection === 'incidencias' && <IncidenciasSection />}
          {activeSection === 'reportes' && <ReportesSection />}
          {activeSection === 'configuracion' && <ConfiguracionSection />}
        </div>
      </main>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">
                {modalType === 'newUser' && 'Nuevo Usuario'}
                {modalType === 'editUser' && 'Editar Usuario'}
                {modalType === 'newService' && 'Nuevo Servicio'}
                {modalType === 'editService' && 'Editar Servicio'}
              </h3>
              <button 
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              {(modalType === 'newUser' || modalType === 'editUser') && (
                <>
                  <input 
                    type="email" 
                    placeholder="Email" 
                    defaultValue={selectedItem?.email || ''}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
                  />
                  <input 
                    type="text" 
                    placeholder="Nombre completo" 
                    defaultValue={selectedItem?.nombre || ''}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
                  />
                  <select 
                    defaultValue={selectedItem?.rol || 'operaciones'}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
                  >
                    <option value="admin">Admin</option>
                    <option value="operaciones">Operaciones</option>
                    <option value="finanzas">Finanzas</option>
                    <option value="logistica">Logística</option>
                    <option value="gerencia">Gerencia</option>
                  </select>
                </>
              )}
              
              {(modalType === 'newService' || modalType === 'editService') && (
                <>
                  <input 
                    type="text" 
                    placeholder="Nombre del servicio" 
                    defaultValue={selectedItem?.nombre || ''}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
                  />
                  <select className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400">
                    <option value="finanzas">Finanzas</option>
                    <option value="logistica">Logística</option>
                  </select>
                  <textarea 
                    placeholder="Descripción" 
                    defaultValue={selectedItem?.descripcion || ''}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 h-24 resize-none"
                  />
                </>
              )}
            </div>
            
            <div className="flex gap-3 mt-6">
              <button 
                onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSaveModal}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notificación Toast */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-right duration-300">
          <div className={`flex items-center gap-3 p-4 rounded-xl shadow-xl border-l-4 backdrop-blur-sm ${
            notification.type === 'success' 
              ? 'bg-white/95 border-green-500 text-green-800' 
              : notification.type === 'error'
              ? 'bg-white/95 border-red-500 text-red-800'
              : 'bg-white/95 border-blue-500 text-blue-800'
          }`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              notification.type === 'success' 
                ? 'bg-green-100' 
                : notification.type === 'error'
                ? 'bg-red-100'
                : 'bg-blue-100'
            }`}>
              {notification.type === 'success' && <CheckCircle className="w-5 h-5 text-green-600" />}
              {notification.type === 'error' && <XCircle className="w-5 h-5 text-red-600" />}
              {notification.type === 'info' && <Bell className="w-5 h-5 text-blue-600" />}
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">{notification.message}</p>
            </div>
            <button 
              onClick={() => setNotification(null)}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Componente auxiliar
const MetricCard = ({ icon: Icon, title, value, change, color }: any) => {
  const colors = {
    blue: 'from-blue-500 to-blue-600',
    red: 'from-red-500 to-red-600',
    green: 'from-green-500 to-green-600',
    yellow: 'from-yellow-500 to-yellow-600'
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-500 text-sm">{title}</p>
          <p className="text-3xl font-bold text-gray-800 mt-2">{value}</p>
          <p className={`text-sm mt-2 ${change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
            {change} desde ayer
          </p>
        </div>
        <div className={`w-12 h-12 bg-gradient-to-br ${colors[color]} rounded-lg flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
};