import React, { useState, useEffect } from 'react';
import { 
  DollarSign, BarChart3, AlertCircle, FileText, CheckCircle2,
  Plus, Bell, LogOut, Menu, X, Download, TrendingUp, Clock,
  Activity, AlertTriangle, User, Calendar
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { supabase } from '../utils/supabase';

interface FinanzasDashboardProps {
  user: string;
  onLogout: () => void;
}

export default function FinanzasDashboard({ user, onLogout }: FinanzasDashboardProps) {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [servicios, setServicios] = useState<any[]>([]);
  const [reclamos, setReclamos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [notification, setNotification] = useState<{type: 'success' | 'error' | 'info', message: string} | null>(null);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 60000); // Actualizar cada minuto
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [serviciosRes, reclamosRes] = await Promise.all([
        supabase.from('servicios_erp').select('*').eq('departamento', 'finanzas'),
        supabase.from('incidentes').select('*').eq('severidad', 'S2').order('creado_en', { ascending: false }).limit(10)
      ]);

      setServicios(serviciosRes.data || []);
      setReclamos(reclamosRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNewReclamo = () => {
    setModalType('newReclamo');
    setShowModal(true);
  };

  const handleSaveReclamo = async () => {
    try {
      const modal = document.querySelector('.fixed.inset-0');
      if (!modal) return;

      const descripcion = (modal.querySelector('textarea') as HTMLTextAreaElement)?.value;
      const tipo = (modal.querySelector('select') as HTMLSelectElement)?.value;
      const servicioId = (modal.querySelectorAll('select')[1] as HTMLSelectElement)?.value;

      if (!descripcion || !tipo || !servicioId) {
        showNotification('error', '⚠️ Por favor completa todos los campos');
        return;
      }

      const { error } = await supabase
        .from('incidentes')
        .insert({
          descripcion: descripcion.trim(),
          severidad: 'S2',
          servicio_id: parseInt(servicioId),
          estado: 'abierto',
          registrado_por: 'b2c322f9-ada5-4f21-bb99-cae37abc9028',
          justificacion: `Reclamo ${tipo}: ${descripcion.trim()}`
        });

      if (error) {
        showNotification('error', `❌ Error: ${error.message}`);
        return;
      }

      showNotification('success', '✅ Reclamo registrado correctamente');
      loadData();
      setShowModal(false);
    } catch (error) {
      showNotification('error', '❌ Error inesperado');
    }
  };

  const handleDownloadReport = (type: string) => {
    if (type === 'sla') {
      const reportContent = `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Reporte SLA Finanzas - ${new Date().toLocaleDateString('es-ES')}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h1 { color: #10B981; text-align: center; }
        .metric { background: #f0fdf4; padding: 15px; border-radius: 8px; margin: 10px 0; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { padding: 12px; border: 1px solid #d1d5db; text-align: left; }
        th { background-color: #f3f4f6; }
    </style>
</head>
<body>
    <h1>💰 REPORTE SLA FINANZAS</h1>
    <p><strong>Período:</strong> ${new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}</p>
    
    <div class="metric">
        <h3>Cumplimiento SLA Financiero</h3>
        <p><strong>Módulo Contable:</strong> 99.1%</p>
        <p><strong>Cierre Mensual:</strong> 98.8%</p>
        <p><strong>Promedio General:</strong> 98.95%</p>
    </div>
    
    <h2>Servicios Financieros</h2>
    <table>
        <thead>
            <tr><th>Servicio</th><th>Disponibilidad</th><th>Estado</th><th>Último Incidente</th></tr>
        </thead>
        <tbody>
            ${servicios.map(s => `
            <tr>
                <td>${s.nombre}</td>
                <td>99.${Math.floor(Math.random() * 9)}%</td>
                <td>${s.estado}</td>
                <td>${new Date().toLocaleDateString()}</td>
            </tr>`).join('')}
        </tbody>
    </table>
</body>
</html>`;
      
      const blob = new Blob([reportContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reporte-sla-finanzas-${new Date().toISOString().split('T')[0]}.html`;
      a.click();
      URL.revokeObjectURL(url);
      showNotification('success', '📋 Reporte SLA descargado');
    } else if (type === 'monthly') {
      showNotification('info', '📊 Generando reporte mensual...');
      setTimeout(() => {
        showNotification('success', '📋 Reporte mensual listo');
      }, 2000);
    }
  };

  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const menuItems = [
    { id: 'dashboard', icon: BarChart3, label: 'Dashboard' },
    { id: 'reclamos', icon: AlertCircle, label: 'Reclamos' },
    { id: 'historial', icon: FileText, label: 'Historial SLA' },
    { id: 'notificaciones', icon: Bell, label: 'Notificaciones' }
  ];

  // Dashboard Section
  const DashboardSection = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard Finanzas</h1>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600">ERP Financiero Online</span>
        </div>
      </div>

      {/* Estado General del ERP */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-green-800">Sistema ERP Financiero</h3>
              <p className="text-green-600">Estado: Operativo - Rendimiento Óptimo</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-green-600">99.1%</div>
            <div className="text-sm text-green-500">Disponibilidad Mensual</div>
          </div>
        </div>
      </div>

      {/* Métricas Principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          icon={DollarSign} 
          title="Módulo Contable" 
          value="99.1%" 
          change="Operativo" 
          color="green" 
        />
        <MetricCard 
          icon={Calendar} 
          title="Cierre Mensual" 
          value="98.8%" 
          change="Disponible" 
          color="green" 
        />
        <MetricCard 
          icon={AlertCircle} 
          title="Reclamos Abiertos" 
          value={reclamos.filter(r => r.estado === 'abierto').length.toString()} 
          change="Pendientes" 
          color="orange" 
        />
        <MetricCard 
          icon={TrendingUp} 
          title="SLA Cumplimiento" 
          value="98.9%" 
          change="+0.2%" 
          color="green" 
        />
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Disponibilidad Mensual</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={[
              { mes: 'May', disponibilidad: 98.5 },
              { mes: 'Jun', disponibilidad: 99.1 },
              { mes: 'Jul', disponibilidad: 98.8 },
              { mes: 'Ago', disponibilidad: 99.3 },
              { mes: 'Sep', disponibilidad: 98.9 },
              { mes: 'Oct', disponibilidad: 99.1 }
            ]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="mes" />
              <YAxis domain={[98, 100]} />
              <Tooltip />
              <Area type="monotone" dataKey="disponibilidad" stroke="#10B981" fill="#10B981" fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Servicios Financieros</h3>
          <div className="space-y-4">
            {servicios.map(servicio => (
              <div key={servicio.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${
                    servicio.estado === 'operativo' ? 'bg-green-500' :
                    servicio.estado === 'degradado' ? 'bg-yellow-500' : 'bg-red-500'
                  }`}></div>
                  <span className="font-medium text-gray-800">{servicio.nombre}</span>
                </div>
                <span className="text-sm text-green-600 font-semibold">99.{Math.floor(Math.random() * 9)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Últimos Incidentes */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Últimos Incidentes Registrados</h3>
        <div className="space-y-3">
          {reclamos.slice(0, 3).map(reclamo => (
            <div key={reclamo.id} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg border">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                <div>
                  <p className="font-medium text-gray-800">{reclamo.descripcion}</p>
                  <p className="text-sm text-gray-500">
                    {reclamo.severidad} - {new Date(reclamo.creado_en).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                reclamo.estado === 'cerrado' ? 'bg-green-100 text-green-700' :
                reclamo.estado === 'en_progreso' ? 'bg-yellow-100 text-yellow-700' :
                'bg-orange-100 text-orange-700'
              }`}>
                {reclamo.estado.replace('_', ' ')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Reclamos Section
  const ReclamosSection = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Gestión de Reclamos</h1>
        <button 
          onClick={handleNewReclamo}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Registrar Reclamo
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">ID</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Descripción</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Tipo</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Estado</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Fecha</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Respuesta</th>
            </tr>
          </thead>
          <tbody>
            {reclamos.map(reclamo => (
              <tr key={reclamo.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="p-4 font-mono text-sm">{reclamo.id}</td>
                <td className="p-4">{reclamo.descripcion}</td>
                <td className="p-4">
                  <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">
                    S2 - Reclamo
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    {reclamo.estado === 'abierto' && <Clock className="w-4 h-4 text-orange-500" />}
                    {reclamo.estado === 'en_progreso' && <Activity className="w-4 h-4 text-yellow-500 animate-pulse" />}
                    {reclamo.estado === 'cerrado' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      reclamo.estado === 'cerrado' ? 'bg-green-100 text-green-700' :
                      reclamo.estado === 'en_progreso' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-orange-100 text-orange-700'
                    }`}>
                      {reclamo.estado === 'abierto' ? 'Recibido' :
                       reclamo.estado === 'en_progreso' ? 'En Revisión' : 'Cerrado'}
                    </span>
                  </div>
                </td>
                <td className="p-4 text-sm">{new Date(reclamo.creado_en).toLocaleDateString()}</td>
                <td className="p-4 text-sm text-gray-500">
                  {reclamo.estado === 'cerrado' ? 'Resuelto por TI' : 'Pendiente'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // Historial Section
  const HistorialSection = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Historial de SLA</h1>
        <div className="flex gap-2">
          <button 
            onClick={() => handleDownloadReport('sla')}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Descargar PDF
          </button>
          <button 
            onClick={() => handleDownloadReport('monthly')}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <FileText className="w-4 h-4" />
            Reporte Mensual
          </button>
        </div>
      </div>

      {/* Gráfico de Tendencia */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Tendencia de Cumplimiento SLA (Últimos 6 meses)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={[
            { mes: 'May', sla: 99.0, real: 98.5 },
            { mes: 'Jun', sla: 99.0, real: 99.1 },
            { mes: 'Jul', sla: 99.0, real: 98.8 },
            { mes: 'Ago', sla: 99.0, real: 99.3 },
            { mes: 'Sep', sla: 99.0, real: 98.9 },
            { mes: 'Oct', sla: 99.0, real: 99.1 }
          ]}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mes" />
            <YAxis domain={[98, 100]} />
            <Tooltip />
            <Line type="monotone" dataKey="sla" stroke="#6B7280" strokeDasharray="5 5" name="SLA Objetivo" />
            <Line type="monotone" dataKey="real" stroke="#10B981" strokeWidth={3} name="Real" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Comparativa Mensual */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Disponibilidad por Servicio</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={[
              { servicio: 'Contable', disponibilidad: 99.1 },
              { servicio: 'Cierre', disponibilidad: 98.8 },
              { servicio: 'Reportes', disponibilidad: 99.3 }
            ]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="servicio" />
              <YAxis domain={[98, 100]} />
              <Tooltip />
              <Bar dataKey="disponibilidad" fill="#10B981" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Métricas del Mes</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
              <span className="text-gray-700">Disponibilidad Promedio</span>
              <span className="font-bold text-green-600">99.1%</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
              <span className="text-gray-700">Tiempo de Respuesta</span>
              <span className="font-bold text-blue-600">1.8s</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-orange-50 rounded-lg">
              <span className="text-gray-700">Incidentes Totales</span>
              <span className="font-bold text-orange-600">{reclamos.length}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-purple-50 rounded-lg">
              <span className="text-gray-700">Cumplimiento SLA</span>
              <span className="font-bold text-purple-600">98.9%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Notificaciones Section
  const NotificacionesSection = () => (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Centro de Notificaciones</h1>
      
      <div className="space-y-4">
        <div className="bg-green-50 border border-green-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <CheckCircle2 className="w-6 h-6 text-green-600 mt-1" />
            <div>
              <h3 className="font-semibold text-green-800">Sistema Operativo</h3>
              <p className="text-green-700 text-sm">Todos los servicios financieros funcionando correctamente</p>
              <p className="text-green-600 text-xs mt-1">Hace 5 minutos</p>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <Bell className="w-6 h-6 text-blue-600 mt-1" />
            <div>
              <h3 className="font-semibold text-blue-800">Mantenimiento Programado</h3>
              <p className="text-blue-700 text-sm">Mantenimiento del módulo contable programado para el domingo 3:00 AM</p>
              <p className="text-blue-600 text-xs mt-1">Hace 2 horas</p>
            </div>
          </div>
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-6 h-6 text-orange-600 mt-1" />
            <div>
              <h3 className="font-semibold text-orange-800">Reclamo Actualizado</h3>
              <p className="text-orange-700 text-sm">Su reclamo #1234 ha sido actualizado a "En Revisión"</p>
              <p className="text-orange-600 text-xs mt-1">Hace 1 día</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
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
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            {sidebarOpen && (
              <div>
                <h2 className="font-bold text-gray-800">SIGSLA</h2>
                <p className="text-xs text-gray-500">Finanzas</p>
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
                  ? 'bg-gradient-to-r from-green-50 to-emerald-50 text-green-600 font-medium'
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
              <p className="text-gray-500 text-sm">💼 Rol: Finanzas</p>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => {
                  const alerts = [
                    '🟢 Módulo contable operativo al 99.1%',
                    '🔔 Mantenimiento programado domingo 3:00 AM',
                    '📋 Reclamo #1234 actualizado'
                  ];
                  showNotification('info', `🔔 Notificaciones:\\n${alerts.join('\\n')}`);
                }}
                className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Ver notificaciones"
              >
                <Bell className="w-6 h-6 text-gray-600" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              </button>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-800">Finanzas</p>
                  <p className="text-xs text-gray-500">{user}</p>
                </div>
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-white" />
                </div>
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

        <div className="p-6">
          {activeSection === 'dashboard' && <DashboardSection />}
          {activeSection === 'reclamos' && <ReclamosSection />}
          {activeSection === 'historial' && <HistorialSection />}
          {activeSection === 'notificaciones' && <NotificacionesSection />}
        </div>
      </main>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 transform transition-all">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Registrar Reclamo</h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <textarea 
                placeholder="Descripción del reclamo o incidente" 
                className="w-full p-3 border border-gray-200 rounded-lg h-24 resize-none focus:outline-none focus:border-green-400"
              />
              <select className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:border-green-400">
                <option value="reclamo">Reclamo</option>
                <option value="incidente">Incidente</option>
              </select>
              <select className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:border-green-400">
                <option value="">Seleccionar servicio afectado</option>
                {servicios.map(servicio => (
                  <option key={servicio.id} value={servicio.id}>
                    {servicio.nombre}
                  </option>
                ))}
              </select>
              <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
                ℹ️ Los reclamos se registran como incidentes S2 y serán revisados por el equipo de TI
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button 
                onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSaveReclamo}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Registrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notificación */}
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
              notification.type === 'success' ? 'bg-green-100' : 
              notification.type === 'error' ? 'bg-red-100' : 'bg-blue-100'
            }`}>
              {notification.type === 'success' && <CheckCircle2 className="w-5 h-5 text-green-600" />}
              {notification.type === 'error' && <AlertCircle className="w-5 h-5 text-red-600" />}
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
    green: 'from-green-500 to-green-600',
    orange: 'from-orange-500 to-orange-600',
    blue: 'from-blue-500 to-blue-600'
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-500 text-sm">{title}</p>
          <p className="text-3xl font-bold text-gray-800 mt-2">{value}</p>
          <p className={`text-sm mt-2 ${
            change === 'Operativo' || change === 'Disponible' || change.startsWith('+') ? 'text-green-600' : 
            change === 'Pendientes' ? 'text-orange-600' : 'text-gray-600'
          }`}>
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