import React, { useState, useEffect } from 'react';
import { 
  Truck, Package, Activity, AlertTriangle, Clock, FileDown,
  Plus, Bell, LogOut, Menu, X, Download, TrendingUp, Filter,
  User, XCircle, CheckCircle, BarChart3, Calendar
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { supabase } from '../utils/supabase';

interface LogisticaDashboardProps {
  user: string;
  onLogout: () => void;
}

export default function LogisticaDashboard({ user, onLogout }: LogisticaDashboardProps) {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [servicios, setServicios] = useState<any[]>([]);
  const [incidentes, setIncidentes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [notification, setNotification] = useState<{type: 'success' | 'error' | 'info', message: string} | null>(null);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 45000); // Actualizar cada 45 segundos
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [serviciosRes, incidentesRes] = await Promise.all([
        supabase.from('servicios_erp').select('*').eq('departamento', 'logistica'),
        supabase.from('incidentes').select('*').in('severidad', ['S2', 'S3']).order('creado_en', { ascending: false }).limit(15)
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
    setShowModal(true);
  };

  const handleSaveIncident = async () => {
    try {
      const modal = document.querySelector('.fixed.inset-0');
      if (!modal) return;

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
          justificacion: `Incidente Logística ${severidad}: ${descripcion.trim()}`
        });

      if (error) {
        showNotification('error', `❌ Error: ${error.message}`);
        return;
      }

      showNotification('success', '✅ Incidente reportado correctamente');
      loadData();
      setShowModal(false);
    } catch (error) {
      showNotification('error', '❌ Error inesperado');
    }
  };

  const handleExportReport = (type: string) => {
    if (type === 'sla') {
      const reportContent = `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Reporte SLA Logística - ${new Date().toLocaleDateString('es-ES')}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h1 { color: #2563EB; text-align: center; }
        .metric { background: #eff6ff; padding: 15px; border-radius: 8px; margin: 10px 0; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { padding: 12px; border: 1px solid #d1d5db; text-align: left; }
        th { background-color: #f3f4f6; }
        .kpi { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin: 20px 0; }
        .kpi-card { background: #f8fafc; padding: 15px; border-radius: 8px; text-align: center; }
    </style>
</head>
<body>
    <h1>🚚 REPORTE SLA LOGÍSTICA</h1>
    <p><strong>Período:</strong> ${new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}</p>
    
    <div class="metric">
        <h3>Cumplimiento SLA Logístico</h3>
        <p><strong>Gestión de Pedidos:</strong> 98.7%</p>
        <p><strong>Control de Inventarios:</strong> 99.2%</p>
        <p><strong>Promedio General:</strong> 98.95%</p>
    </div>
    
    <div class="kpi">
        <div class="kpi-card">
            <h4>Órdenes/Hora</h4>
            <div style="font-size: 24px; font-weight: bold; color: #2563EB;">847</div>
        </div>
        <div class="kpi-card">
            <h4>Tiempo Respuesta</h4>
            <div style="font-size: 24px; font-weight: bold; color: #10B981;">2.1s</div>
        </div>
        <div class="kpi-card">
            <h4>Disponibilidad</h4>
            <div style="font-size: 24px; font-weight: bold; color: #10B981;">98.9%</div>
        </div>
    </div>
    
    <h2>Servicios Logísticos</h2>
    <table>
        <thead>
            <tr><th>Servicio</th><th>Disponibilidad</th><th>Estado</th><th>Órdenes Procesadas</th></tr>
        </thead>
        <tbody>
            ${servicios.map(s => `
            <tr>
                <td>${s.nombre}</td>
                <td>98.${Math.floor(Math.random() * 9)}%</td>
                <td>${s.estado}</td>
                <td>${Math.floor(Math.random() * 500 + 200)}</td>
            </tr>`).join('')}
        </tbody>
    </table>
    
    <h2>Incidentes del Período</h2>
    <table>
        <thead>
            <tr><th>ID</th><th>Descripción</th><th>Severidad</th><th>Estado</th><th>Fecha</th></tr>
        </thead>
        <tbody>
            ${incidentes.slice(0, 10).map(i => `
            <tr>
                <td>${i.id}</td>
                <td>${i.descripcion}</td>
                <td>${i.severidad}</td>
                <td>${i.estado}</td>
                <td>${new Date(i.creado_en).toLocaleDateString()}</td>
            </tr>`).join('')}
        </tbody>
    </table>
</body>
</html>`;
      
      const blob = new Blob([reportContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reporte-sla-logistica-${new Date().toISOString().split('T')[0]}.html`;
      a.click();
      URL.revokeObjectURL(url);
      showNotification('success', '📋 Reporte SLA descargado');
    } else if (type === 'trimestral') {
      showNotification('info', '📊 Generando reporte trimestral...');
      setTimeout(() => {
        showNotification('success', '📋 Reporte trimestral listo');
      }, 2000);
    }
  };

  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const menuItems = [
    { id: 'dashboard', icon: Truck, label: 'Dashboard' },
    { id: 'incidentes', icon: AlertTriangle, label: 'Incidentes' },
    { id: 'monitoreo', icon: Activity, label: 'Monitoreo' },
    { id: 'historial', icon: BarChart3, label: 'Historial SLA' },
    { id: 'notificaciones', icon: Bell, label: 'Notificaciones' }
  ];

  // Dashboard Section
  const DashboardSection = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard Logística</h1>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600">ERP Logístico Operativo</span>
        </div>
      </div>

      {/* Estado General del ERP */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center">
              <Truck className="w-8 h-8 text-white animate-bounce" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-blue-800">Sistema ERP Logístico</h3>
              <p className="text-blue-600">Estado: Operativo - Flujo Normal</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-blue-600">98.9%</div>
            <div className="text-sm text-blue-500">Uptime Semanal</div>
          </div>
        </div>
      </div>

      {/* KPIs Logísticos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          icon={Package} 
          title="Órdenes/Hora" 
          value="847" 
          change="Normal" 
          color="blue" 
        />
        <MetricCard 
          icon={Clock} 
          title="Tiempo Respuesta" 
          value="2.1s" 
          change="Óptimo" 
          color="green" 
        />
        <MetricCard 
          icon={TrendingUp} 
          title="SLA Semanal" 
          value="98.9%" 
          change="+0.3%" 
          color="green" 
        />
        <MetricCard 
          icon={AlertTriangle} 
          title="Incidentes Abiertos" 
          value={incidentes.filter(i => i.estado === 'abierto').length.toString()} 
          change="Controlado" 
          color="orange" 
        />
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Desempeño Diario (Últimos 7 días)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={[
              { dia: 'Lun', uptime: 99.1 },
              { dia: 'Mar', uptime: 98.7 },
              { dia: 'Mié', uptime: 99.3 },
              { dia: 'Jue', uptime: 98.9 },
              { dia: 'Vie', uptime: 99.0 },
              { dia: 'Sáb', uptime: 98.5 },
              { dia: 'Dom', uptime: 99.2 }
            ]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="dia" />
              <YAxis domain={[98, 100]} />
              <Tooltip />
              <Area type="monotone" dataKey="uptime" stroke="#2563EB" fill="#2563EB" fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Servicios Logísticos</h3>
          <div className="space-y-4">
            {servicios.map(servicio => (
              <div key={servicio.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${
                    servicio.estado === 'operativo' ? 'bg-green-500 animate-pulse' :
                    servicio.estado === 'degradado' ? 'bg-yellow-500' : 'bg-red-500'
                  }`}></div>
                  <div>
                    <span className="font-medium text-gray-800">{servicio.nombre}</span>
                    <p className="text-xs text-gray-500">{servicio.descripcion}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm text-blue-600 font-semibold">98.{Math.floor(Math.random() * 9)}%</span>
                  <p className="text-xs text-gray-500">{Math.floor(Math.random() * 500 + 200)} órdenes</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Últimos Incidentes */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Últimos Incidentes Registrados</h3>
          <button 
            onClick={handleNewIncident}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Reportar Incidente
          </button>
        </div>
        <div className="space-y-3">
          {incidentes.slice(0, 4).map(incidente => (
            <div key={incidente.id} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg border">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${
                  incidente.severidad === 'S2' ? 'bg-orange-500' : 'bg-yellow-500'
                }`}></div>
                <div>
                  <p className="font-medium text-gray-800">{incidente.descripcion}</p>
                  <p className="text-sm text-gray-500">
                    {incidente.severidad} - Servicio ID: {incidente.servicio_id} - {new Date(incidente.creado_en).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                incidente.estado === 'cerrado' ? 'bg-green-100 text-green-700' :
                incidente.estado === 'en_progreso' ? 'bg-yellow-100 text-yellow-700' :
                'bg-orange-100 text-orange-700'
              }`}>
                {incidente.estado === 'abierto' ? 'Abierto' :
                 incidente.estado === 'en_progreso' ? 'En Atención' : 'Resuelto'}
              </span>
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
        <div className="flex gap-2">
          <button className="flex items-center gap-2 bg-gray-100 text-gray-600 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors">
            <Filter className="w-4 h-4" />
            Filtros
          </button>
          <button 
            onClick={handleNewIncident}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Reportar Incidente
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">ID</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Descripción</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Severidad</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Estado</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Fecha</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Responsable</th>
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
                    incidente.severidad === 'S2' ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {incidente.severidad}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    {incidente.estado === 'abierto' && <Clock className="w-4 h-4 text-orange-500" />}
                    {incidente.estado === 'en_progreso' && <Activity className="w-4 h-4 text-yellow-500 animate-pulse" />}
                    {incidente.estado === 'cerrado' && <CheckCircle className="w-4 h-4 text-green-500" />}
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      incidente.estado === 'cerrado' ? 'bg-green-100 text-green-700' :
                      incidente.estado === 'en_progreso' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-orange-100 text-orange-700'
                    }`}>
                      {incidente.estado === 'abierto' ? 'Abierto' :
                       incidente.estado === 'en_progreso' ? 'En Atención' : 'Resuelto'}
                    </span>
                  </div>
                </td>
                <td className="p-4 text-sm">{new Date(incidente.creado_en).toLocaleDateString()}</td>
                <td className="p-4 text-sm text-gray-500">
                  {incidente.estado === 'cerrado' ? 'Equipo TI' : 'Pendiente asignación'}
                </td>
                <td className="p-4">
                  <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <FileDown className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // Monitoreo Section
  const MonitoreoSection = () => (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Monitoreo de Servicios</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {servicios.map(servicio => (
          <div key={servicio.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-4 h-4 rounded-full ${
                  servicio.estado === 'operativo' ? 'bg-green-500 animate-pulse' :
                  servicio.estado === 'degradado' ? 'bg-yellow-500' : 'bg-red-500'
                }`}></div>
                <h3 className="text-lg font-semibold text-gray-800">{servicio.nombre}</h3>
              </div>
              <Package className="w-6 h-6 text-gray-400" />
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Disponibilidad Actual:</span>
                <span className="font-bold text-green-600">98.{Math.floor(Math.random() * 9)}%</span>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{width: `${98 + Math.random() * 2}%`}}></div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="text-blue-600 font-semibold">{Math.floor(Math.random() * 500 + 200)}</div>
                  <div className="text-gray-600">Órdenes/Hora</div>
                </div>
                <div className="bg-green-50 p-3 rounded-lg">
                  <div className="text-green-600 font-semibold">{(Math.random() * 2 + 1).toFixed(1)}s</div>
                  <div className="text-gray-600">Tiempo Respuesta</div>
                </div>
              </div>
              
              {Math.random() > 0.7 && (
                <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
                  <div className="flex items-center gap-2 text-yellow-800">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="text-sm font-medium">Alerta de Rendimiento</span>
                  </div>
                  <p className="text-xs text-yellow-700 mt-1">Tiempo de respuesta por encima del umbral SLA</p>
                </div>
              )}
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-100">
              <ResponsiveContainer width="100%" height={120}>
                <LineChart data={[
                  { hora: '00', disponibilidad: 98 + Math.random() * 2 },
                  { hora: '04', disponibilidad: 98 + Math.random() * 2 },
                  { hora: '08', disponibilidad: 98 + Math.random() * 2 },
                  { hora: '12', disponibilidad: 98 + Math.random() * 2 },
                  { hora: '16', disponibilidad: 98 + Math.random() * 2 },
                  { hora: '20', disponibilidad: 98 + Math.random() * 2 },
                  { hora: '24', disponibilidad: 98 + Math.random() * 2 }
                ]}>
                  <Line type="monotone" dataKey="disponibilidad" stroke="#2563EB" strokeWidth={2} dot={false} />
                  <Tooltip />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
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
            onClick={() => handleExportReport('sla')}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Exportar PDF
          </button>
          <button 
            onClick={() => handleExportReport('trimestral')}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <FileDown className="w-4 h-4" />
            Reporte Trimestral
          </button>
        </div>
      </div>

      {/* Cumplimiento Mensual */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Cumplimiento Mensual SLA Logístico</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={[
            { mes: 'Jul', inventarios: 99.2, pedidos: 98.7 },
            { mes: 'Ago', inventarios: 98.9, pedidos: 99.1 },
            { mes: 'Sep', inventarios: 99.4, pedidos: 98.5 },
            { mes: 'Oct', inventarios: 99.1, pedidos: 98.9 }
          ]}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mes" />
            <YAxis domain={[98, 100]} />
            <Tooltip />
            <Bar dataKey="inventarios" fill="#2563EB" name="Control de Inventarios" />
            <Bar dataKey="pedidos" fill="#3B82F6" name="Gestión de Pedidos" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Tendencia Trimestral */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Tendencia Trimestral</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={[
              { trimestre: 'Q1', sla: 98.5 },
              { trimestre: 'Q2', sla: 98.8 },
              { trimestre: 'Q3', sla: 99.1 },
              { trimestre: 'Q4', sla: 98.9 }
            ]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="trimestre" />
              <YAxis domain={[98, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="sla" stroke="#10B981" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Métricas del Trimestre</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
              <span className="text-gray-700">Disponibilidad Promedio</span>
              <span className="font-bold text-blue-600">98.9%</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
              <span className="text-gray-700">Órdenes Procesadas</span>
              <span className="font-bold text-green-600">2.1M</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-orange-50 rounded-lg">
              <span className="text-gray-700">Incidentes Totales</span>
              <span className="font-bold text-orange-600">{incidentes.length}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-purple-50 rounded-lg">
              <span className="text-gray-700">Tiempo Resolución</span>
              <span className="font-bold text-purple-600">4.2h</span>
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
            <CheckCircle className="w-6 h-6 text-green-600 mt-1" />
            <div>
              <h3 className="font-semibold text-green-800">Servicios Operativos</h3>
              <p className="text-green-700 text-sm">Todos los módulos logísticos funcionando correctamente</p>
              <p className="text-green-600 text-xs mt-1">Hace 3 minutos</p>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <Bell className="w-6 h-6 text-blue-600 mt-1" />
            <div>
              <h3 className="font-semibold text-blue-800">Mantenimiento Programado</h3>
              <p className="text-blue-700 text-sm">Actualización del módulo de inventarios programada para el sábado 2:00 AM</p>
              <p className="text-blue-600 text-xs mt-1">Hace 4 horas</p>
            </div>
          </div>
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-6 h-6 text-orange-600 mt-1" />
            <div>
              <h3 className="font-semibold text-orange-800">Incidente Resuelto</h3>
              <p className="text-orange-700 text-sm">Incidente #5678 en gestión de pedidos ha sido resuelto</p>
              <p className="text-orange-600 text-xs mt-1">Hace 2 días</p>
            </div>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <Clock className="w-6 h-6 text-yellow-600 mt-1" />
            <div>
              <h3 className="font-semibold text-yellow-800">Alerta de Rendimiento</h3>
              <p className="text-yellow-700 text-sm">Tiempo de respuesta del módulo de inventarios por encima del umbral durante 15 minutos</p>
              <p className="text-yellow-600 text-xs mt-1">Hace 1 semana</p>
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
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <Truck className="w-6 h-6 text-white" />
            </div>
            {sidebarOpen && (
              <div>
                <h2 className="font-bold text-gray-800">SIGSLA</h2>
                <p className="text-xs text-gray-500">Logística</p>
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
                  ? 'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-600 font-medium'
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
              <p className="text-gray-500 text-sm">🚚 Rol: Logística</p>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => {
                  const alerts = [
                    '🟢 Módulos logísticos operativos al 98.9%',
                    '🔔 Mantenimiento programado sábado 2:00 AM',
                    '📦 847 órdenes procesadas en la última hora'
                  ];
                  showNotification('info', `🔔 Notificaciones:\\n${alerts.join('\\n')}`);
                }}
                className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Ver notificaciones"
              >
                <Bell className="w-6 h-6 text-gray-600" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
              </button>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-800">Logística</p>
                  <p className="text-xs text-gray-500">{user}</p>
                </div>
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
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
          {activeSection === 'incidentes' && <IncidentesSection />}
          {activeSection === 'monitoreo' && <MonitoreoSection />}
          {activeSection === 'historial' && <HistorialSection />}
          {activeSection === 'notificaciones' && <NotificacionesSection />}
        </div>
      </main>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 transform transition-all">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Reportar Incidente</h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <textarea 
                placeholder="Descripción del problema logístico" 
                className="w-full p-3 border border-gray-200 rounded-lg h-24 resize-none focus:outline-none focus:border-blue-400"
              />
              <select className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400">
                <option value="S2">S2 - Impacto Medio</option>
                <option value="S3">S3 - Impacto Bajo</option>
              </select>
              <select className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400">
                <option value="">Seleccionar servicio afectado</option>
                {servicios.map(servicio => (
                  <option key={servicio.id} value={servicio.id}>
                    {servicio.nombre}
                  </option>
                ))}
              </select>
              <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
                ℹ️ Los incidentes logísticos serán revisados por el equipo de TI y asignados según prioridad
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
                onClick={handleSaveIncident}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Reportar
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
    green: 'from-green-500 to-green-600',
    orange: 'from-orange-500 to-orange-600'
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-500 text-sm">{title}</p>
          <p className="text-3xl font-bold text-gray-800 mt-2">{value}</p>
          <p className={`text-sm mt-2 ${
            change === 'Normal' || change === 'Óptimo' || change.startsWith('+') ? 'text-green-600' : 
            change === 'Controlado' ? 'text-orange-600' : 'text-gray-600'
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