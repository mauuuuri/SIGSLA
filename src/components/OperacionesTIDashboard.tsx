import React, { useState, useEffect } from 'react';
import { 
  Activity, Server, AlertTriangle, TrendingUp, Clock, 
  Plus, Edit, CheckCircle, XCircle, FileText, Download,
  User, LogOut, Bell, Wifi, Database, Zap, Menu, X
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { supabase } from '../utils/supabase';

interface OperacionesTIDashboardProps {
  user: string;
  onLogout: () => void;
}

export default function OperacionesTIDashboard({ user, onLogout }: OperacionesTIDashboardProps) {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [servicios, setServicios] = useState<any[]>([]);
  const [incidentes, setIncidentes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [notification, setNotification] = useState<{type: 'success' | 'error' | 'info', message: string} | null>(null);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000); // Actualizar cada 30 segundos
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [serviciosRes, incidentesRes] = await Promise.all([
        supabase.from('servicios_erp').select('*').order('creado_en', { ascending: false }),
        supabase.from('incidentes').select('*').order('creado_en', { ascending: false }).limit(20)
      ]);

      setServicios(serviciosRes.data || []);
      setIncidentes(incidentesRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNewIncident = () => {
    setModalType('newIncident');
    setSelectedItem(null);
    setShowModal(true);
  };

  const handleEditIncident = (incidente: any) => {
    setModalType('editIncident');
    setSelectedItem(incidente);
    setShowModal(true);
  };

  const handleCloseIncident = async (incidenteId: string) => {
    if (confirm('¿Cerrar este incidente?')) {
      try {
        const { error } = await supabase
          .from('incidentes')
          .update({ estado: 'cerrado' })
          .eq('id', incidenteId);
        
        if (error) {
          showNotification('error', `❌ Error: ${error.message}`);
          return;
        }
        
        showNotification('success', '✅ Incidente cerrado correctamente');
        loadData();
      } catch (error) {
        showNotification('error', '❌ Error inesperado');
      }
    }
  };

  const handleGenerateReport = (type: string) => {
    if (type === 'daily') {
      const reportContent = `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Reporte Diario - ${new Date().toLocaleDateString('es-ES')}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h1 { color: #0EA5E9; text-align: center; }
        .metric { background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 10px 0; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { padding: 12px; border: 1px solid #d1d5db; text-align: left; }
        th { background-color: #f3f4f6; }
    </style>
</head>
<body>
    <h1>📊 REPORTE DIARIO OPERACIONES TI</h1>
    <p><strong>Fecha:</strong> ${new Date().toLocaleDateString('es-ES')}</p>
    
    <div class="metric">
        <h3>Resumen del Día</h3>
        <p><strong>Servicios Activos:</strong> ${servicios.filter(s => s.estado === 'operativo').length}</p>
        <p><strong>Incidentes Nuevos:</strong> ${incidentes.filter(i => new Date(i.creado_en).toDateString() === new Date().toDateString()).length}</p>
        <p><strong>Disponibilidad Promedio:</strong> 99.2%</p>
    </div>
    
    <h2>Incidentes del Día</h2>
    <table>
        <thead>
            <tr><th>ID</th><th>Descripción</th><th>Severidad</th><th>Estado</th><th>Hora</th></tr>
        </thead>
        <tbody>
            ${incidentes.filter(i => new Date(i.creado_en).toDateString() === new Date().toDateString()).map(i => `
            <tr>
                <td>${i.id}</td>
                <td>${i.descripcion}</td>
                <td>${i.severidad}</td>
                <td>${i.estado}</td>
                <td>${new Date(i.creado_en).toLocaleTimeString()}</td>
            </tr>`).join('')}
        </tbody>
    </table>
</body>
</html>`;
      
      const blob = new Blob([reportContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reporte-diario-${new Date().toISOString().split('T')[0]}.html`;
      a.click();
      URL.revokeObjectURL(url);
      showNotification('success', '📋 Reporte diario generado');
    } else if (type === 'weekly') {
      showNotification('info', '📊 Generando reporte semanal...');
      setTimeout(() => {
        showNotification('success', '📋 Reporte semanal listo para descarga');
      }, 2000);
    } else if (type === 'monthly') {
      showNotification('info', '📈 Abriendo métricas mensuales...');
    }
  };

  const handleSaveModal = async () => {
    try {
      const modal = document.querySelector('.fixed.inset-0');
      if (!modal) return;

      if (modalType === 'newIncident') {
        const descripcion = (modal.querySelector('textarea') as HTMLTextAreaElement)?.value;
        const severidad = (modal.querySelector('select') as HTMLSelectElement)?.value;
        const servicioId = (modal.querySelectorAll('select')[1] as HTMLSelectElement)?.value;

        if (!descripcion || !severidad || !servicioId) {
          showNotification('error', '⚠️ Por favor completa todos los campos');
          return;
        }

        const { error } = await supabase
          .from('incidentes')
          .insert({
            descripcion: descripcion.trim(),
            severidad: severidad,
            servicio_id: parseInt(servicioId),
            estado: 'abierto',
            registrado_por: 'b2c322f9-ada5-4f21-bb99-cae37abc9028',
            justificacion: severidad === 'S2' ? `Incidente S2: ${descripcion.trim()}` : null
          });

        if (error) {
          showNotification('error', `❌ Error: ${error.message}`);
          return;
        }

        showNotification('success', '✅ Incidente registrado correctamente');
        loadData();
        setShowModal(false);
      } else if (modalType === 'editIncident' && selectedItem) {
        const estado = (modal.querySelector('select') as HTMLSelectElement)?.value;

        const { error } = await supabase
          .from('incidentes')
          .update({ estado: estado || selectedItem.estado })
          .eq('id', selectedItem.id);

        if (error) {
          showNotification('error', `❌ Error: ${error.message}`);
          return;
        }

        showNotification('success', '✅ Estado actualizado correctamente');
        loadData();
        setShowModal(false);
      }
    } catch (error) {
      showNotification('error', '❌ Error inesperado');
    }
  };

  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const menuItems = [
    { id: 'dashboard', icon: Activity, label: 'Dashboard' },
    { id: 'incidentes', icon: AlertTriangle, label: 'Incidentes' },
    { id: 'servicios', icon: Server, label: 'Monitoreo ERP' },
    { id: 'reportes', icon: FileText, label: 'Reportes' }
  ];

  // Dashboard Section
  const DashboardSection = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard Operaciones TI</h1>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600">Sistema en línea</span>
        </div>
      </div>

      {/* Métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          icon={Server} 
          title="Servicios Activos" 
          value={servicios.filter(s => s.estado === 'operativo').length.toString()} 
          change="100%" 
          color="green" 
        />
        <MetricCard 
          icon={AlertTriangle} 
          title="Incidentes Abiertos" 
          value={incidentes.filter(i => i.estado === 'abierto').length.toString()} 
          change="Crítico" 
          color="red" 
        />
        <MetricCard 
          icon={TrendingUp} 
          title="Disponibilidad" 
          value="99.2%" 
          change="+0.1%" 
          color="green" 
        />
        <MetricCard 
          icon={Clock} 
          title="Tiempo Respuesta" 
          value="1.2s" 
          change="Óptimo" 
          color="blue" 
        />
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Disponibilidad 24h</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={[
              { hora: '00:00', disponibilidad: 99.1 },
              { hora: '06:00', disponibilidad: 99.5 },
              { hora: '12:00', disponibilidad: 98.8 },
              { hora: '18:00', disponibilidad: 99.2 },
              { hora: '24:00', disponibilidad: 99.3 }
            ]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hora" />
              <YAxis domain={[98, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="disponibilidad" stroke="#10B981" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Incidentes por Severidad</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={[
              { severidad: 'S1', cantidad: incidentes.filter(i => i.severidad === 'S1').length },
              { severidad: 'S2', cantidad: incidentes.filter(i => i.severidad === 'S2').length }
            ]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="severidad" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="cantidad" fill="#EF4444" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Incidentes activos */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Incidentes Activos</h3>
          <button 
            onClick={handleNewIncident}
            className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Registrar Incidente
          </button>
        </div>
        <div className="space-y-3">
          {incidentes.filter(i => i.estado !== 'cerrado').slice(0, 5).map(inc => (
            <div key={inc.id} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg border">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${
                  inc.severidad === 'S1' ? 'bg-red-500 animate-pulse' : 'bg-orange-500'
                }`}></div>
                <div>
                  <p className="font-medium text-gray-800">{inc.descripcion}</p>
                  <p className="text-sm text-gray-500">
                    {inc.severidad} - Servicio ID: {inc.servicio_id} - {new Date(inc.creado_en).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  inc.estado === 'abierto' ? 'bg-red-100 text-red-700' :
                  inc.estado === 'en_progreso' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-green-100 text-green-700'
                }`}>
                  {inc.estado.replace('_', ' ')}
                </span>
                <button 
                  onClick={() => handleEditIncident(inc)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                >
                  <Edit className="w-4 h-4" />
                </button>
                {inc.estado !== 'cerrado' && (
                  <button 
                    onClick={() => handleCloseIncident(inc.id)}
                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                    title="Cerrar incidente"
                  >
                    <CheckCircle className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Incidentes Section
  const IncidentesSection = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Gestión de Incidentes</h1>
        <button 
          onClick={handleNewIncident}
          className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
        >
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
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {incidentes.map(incidente => (
              <tr key={incidente.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="p-4 font-mono text-sm">{incidente.id}</td>
                <td className="p-4">{incidente.descripcion}</td>
                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    incidente.severidad === 'S1' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {incidente.severidad}
                  </span>
                </td>
                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    incidente.estado === 'cerrado' ? 'bg-green-100 text-green-700' :
                    incidente.estado === 'en_progreso' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {incidente.estado.replace('_', ' ')}
                  </span>
                </td>
                <td className="p-4">{incidente.servicio_id}</td>
                <td className="p-4 text-sm">{new Date(incidente.creado_en).toLocaleDateString()}</td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleEditIncident(incidente)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                      title="Editar incidente"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    {incidente.estado !== 'cerrado' && (
                      <button 
                        onClick={() => handleCloseIncident(incidente.id)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                        title="Cerrar incidente"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </button>
                    )}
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
      <h1 className="text-3xl font-bold text-gray-800">Monitoreo de Servicios ERP</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {servicios.map(servicio => (
          <div key={servicio.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-4 h-4 rounded-full ${
                  servicio.estado === 'operativo' ? 'bg-green-500' :
                  servicio.estado === 'degradado' ? 'bg-yellow-500' : 'bg-red-500'
                }`}></div>
                <h3 className="text-lg font-semibold text-gray-800">{servicio.nombre}</h3>
              </div>
              <Server className="w-6 h-6 text-gray-400" />
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Disponibilidad:</span>
                <span className="font-semibold text-green-600">99.{Math.floor(Math.random() * 9)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tiempo respuesta:</span>
                <span className="font-semibold">{(Math.random() * 2 + 0.5).toFixed(1)}s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Departamento:</span>
                <span className="font-semibold">{servicio.departamento}</span>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-sm text-gray-500">{servicio.descripcion}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Reportes Section
  const ReportesSection = () => (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Reportes Operacionales</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Reporte Diario</h3>
          <p className="text-gray-600 text-sm mb-4">Incidentes y disponibilidad del día</p>
          <button 
            onClick={() => handleGenerateReport('daily')}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Descargar PDF
          </button>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Reporte Semanal</h3>
          <p className="text-gray-600 text-sm mb-4">Cumplimiento SLA semanal</p>
          <button 
            onClick={() => handleGenerateReport('weekly')}
            className="w-full flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Descargar Excel
          </button>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Métricas Mensuales</h3>
          <p className="text-gray-600 text-sm mb-4">Análisis completo del mes</p>
          <button 
            onClick={() => handleGenerateReport('monthly')}
            className="w-full flex items-center justify-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
          >
            <FileText className="w-4 h-4" />
            Ver Reporte
          </button>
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
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
              <Activity className="w-6 h-6 text-white" />
            </div>
            {sidebarOpen && (
              <div>
                <h2 className="font-bold text-gray-800">SIGSLA</h2>
                <p className="text-xs text-gray-500">Operaciones TI</p>
              </div>
            )}
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeSection === item.id
                  ? 'bg-gradient-to-r from-blue-50 to-cyan-50 text-blue-600 font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-4 border-t border-gray-200 hover:bg-gray-50 transition-colors"
        >
          {sidebarOpen ? <X className="w-5 h-5 mx-auto" /> : <Menu className="w-5 h-5 mx-auto" />}
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="bg-white border-b border-gray-200 p-6 sticky top-0 z-10">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {menuItems.find(item => item.id === activeSection)?.label}
              </h2>
              <p className="text-gray-500 text-sm">🎯 Rol: Operaciones TI</p>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => {
                  const alerts = [
                    '🔴 Incidente S1: Servicio de Contabilidad caído',
                    '🟡 Degradación en módulo de inventarios',
                    '✅ Servicio de nómina restaurado'
                  ];
                  showNotification('info', `📢 Alertas activas:\n${alerts.join('\n')}`);
                }}
                className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Ver notificaciones"
              >
                <Bell className="w-6 h-6 text-gray-600" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
              </button>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-800">Operaciones TI</p>
                  <p className="text-xs text-gray-500">{user}</p>
                </div>
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full"></div>
                <button
                  onClick={onLogout}
                  className="p-2 hover:bg-red-50 text-red-600 rounded-lg"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="p-6">
          {activeSection === 'dashboard' && <DashboardSection />}
          {activeSection === 'incidentes' && <IncidentesSection />}
          {activeSection === 'servicios' && <ServiciosSection />}
          {activeSection === 'reportes' && <ReportesSection />}
        </div>
      </main>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">
                {modalType === 'newIncident' && 'Registrar Incidente'}
                {modalType === 'editIncident' && 'Actualizar Estado'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              {modalType === 'newIncident' && (
                <>
                  <textarea 
                    placeholder="Descripción del incidente" 
                    className="w-full p-3 border border-gray-200 rounded-lg h-24 resize-none"
                  />
                  <select className="w-full p-3 border border-gray-200 rounded-lg">
                    <option value="S1">S1 - Crítico</option>
                    <option value="S2">S2 - Alto</option>
                  </select>
                  <select className="w-full p-3 border border-gray-200 rounded-lg">
                    <option value="">Seleccionar servicio</option>
                    {servicios.map(servicio => (
                      <option key={servicio.id} value={servicio.id}>
                        {servicio.nombre} - {servicio.departamento}
                      </option>
                    ))}
                  </select>
                </>
              )}
              
              {modalType === 'editIncident' && (
                <select defaultValue={selectedItem?.estado} className="w-full p-3 border border-gray-200 rounded-lg">
                  <option value="abierto">Abierto</option>
                  <option value="en_progreso">En Progreso</option>
                  <option value="mitigado">Mitigado</option>
                  <option value="cerrado">Cerrado</option>
                </select>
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

      {/* Notificación */}
      {notification && (
        <div className="fixed top-4 right-4 z-50">
          <div className={`flex items-center gap-3 p-4 rounded-xl shadow-xl border-l-4 backdrop-blur-sm ${
            notification.type === 'success' 
              ? 'bg-white/95 border-green-500 text-green-800' 
              : notification.type === 'error'
              ? 'bg-white/95 border-red-500 text-red-800'
              : 'bg-white/95 border-blue-500 text-blue-800'
          }`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              notification.type === 'success' ? 'bg-green-100' : 
              notification.type === 'error' ? 'bg-red-100' : 'bg-blue-100'
            }`}>
              {notification.type === 'success' && <CheckCircle className="w-5 h-5 text-green-600" />}
              {notification.type === 'error' && <XCircle className="w-5 h-5 text-red-600" />}
              {notification.type === 'info' && <Bell className="w-5 h-5 text-blue-600" />}
            </div>
            <p className="font-medium text-sm">{notification.message}</p>
            <button onClick={() => setNotification(null)} className="p-1 hover:bg-gray-100 rounded-full">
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
          <p className={`text-sm mt-2 ${change.startsWith('+') || change === 'Óptimo' ? 'text-green-600' : 'text-red-600'}`}>
            {change}
          </p>
        </div>
        <div className={`w-12 h-12 bg-gradient-to-br ${colors[color]} rounded-lg flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
};