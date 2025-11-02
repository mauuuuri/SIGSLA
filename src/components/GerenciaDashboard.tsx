import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, BarChart3, CheckCircle2, XCircle, FileDown, Scale, UserCheck,
  LogOut, Menu, X, Download, AlertTriangle, Clock, Target, Award,
  Eye, ThumbsUp, ThumbsDown, Calendar, DollarSign, Activity
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ComposedChart } from 'recharts';
import { supabase } from '../utils/supabase';

interface GerenciaDashboardProps {
  user: string;
  onLogout: () => void;
}

export default function GerenciaDashboard({ user, onLogout }: GerenciaDashboardProps) {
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
    const interval = setInterval(loadData, 120000); // Actualizar cada 2 minutos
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

  const handleApprovePIM = (pimId: string, action: 'approve' | 'reject') => {
    const actionText = action === 'approve' ? 'aprobado' : 'rechazado';
    showNotification('success', `✅ PIM #${pimId} ${actionText} correctamente`);
  };

  const handleValidateSanction = (sanctionId: string, action: 'validate' | 'reject') => {
    const actionText = action === 'validate' ? 'validada' : 'rechazada';
    showNotification('success', `⚖️ Sanción #${sanctionId} ${actionText} correctamente`);
  };

  const handleGenerateExecutiveReport = (type: string) => {
    if (type === 'sla') {
      const reportContent = `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Reporte Ejecutivo SLA - ${new Date().toLocaleDateString('es-ES')}</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 20px; background: #f8fafc; }
        .header { background: linear-gradient(135deg, #0f172a, #1e40af); color: white; padding: 30px; border-radius: 12px; text-align: center; margin-bottom: 30px; }
        h1 { margin: 0; font-size: 2.5em; font-weight: 300; }
        .subtitle { opacity: 0.9; margin-top: 10px; }
        .executive-summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin: 30px 0; }
        .kpi-card { background: white; padding: 25px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); text-align: center; }
        .kpi-value { font-size: 2.5em; font-weight: bold; margin-bottom: 10px; }
        .kpi-label { color: #64748b; font-size: 0.9em; text-transform: uppercase; letter-spacing: 1px; }
        .section { background: white; padding: 25px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); margin: 20px 0; }
        .area-comparison { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin: 20px 0; }
        .area-card { padding: 20px; border-radius: 8px; text-align: center; }
        .finanzas { background: linear-gradient(135deg, #ecfdf5, #d1fae5); border-left: 4px solid #10b981; }
        .logistica { background: linear-gradient(135deg, #eff6ff, #dbeafe); border-left: 4px solid #2563eb; }
        .operaciones { background: linear-gradient(135deg, #fef7ff, #f3e8ff); border-left: 4px solid #8b5cf6; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { padding: 15px; border-bottom: 1px solid #e2e8f0; text-align: left; }
        th { background: #f8fafc; font-weight: 600; color: #374151; }
        .status-excellent { color: #10b981; font-weight: bold; }
        .status-good { color: #3b82f6; font-weight: bold; }
        .status-warning { color: #f59e0b; font-weight: bold; }
        .status-critical { color: #dc2626; font-weight: bold; }
    </style>
</head>
<body>
    <div class="header">
        <h1>📊 REPORTE EJECUTIVO SLA</h1>
        <div class="subtitle">Análisis Integral de Cumplimiento - ${new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}</div>
    </div>
    
    <div class="executive-summary">
        <div class="kpi-card">
            <div class="kpi-value" style="color: #10b981;">98.7%</div>
            <div class="kpi-label">SLA Global</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-value" style="color: #2563eb;">${incidentes.length}</div>
            <div class="kpi-label">Incidentes Totales</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-value" style="color: #f59e0b;">1.8s</div>
            <div class="kpi-label">Tiempo Respuesta</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-value" style="color: #8b5cf6;">$12,500</div>
            <div class="kpi-label">Ahorro Mensual</div>
        </div>
    </div>

    <div class="section">
        <h2>Resumen por Área</h2>
        <div class="area-comparison">
            <div class="area-card finanzas">
                <h3>💰 Finanzas</h3>
                <div style="font-size: 1.8em; font-weight: bold; color: #10b981;">99.1%</div>
                <div>SLA Cumplimiento</div>
                <div style="margin-top: 10px; font-size: 0.9em; color: #64748b;">
                    ${incidentes.filter(i => i.severidad === 'S2').length} incidentes S2
                </div>
            </div>
            <div class="area-card logistica">
                <h3>🚚 Logística</h3>
                <div style="font-size: 1.8em; font-weight: bold; color: #2563eb;">98.9%</div>
                <div>SLA Cumplimiento</div>
                <div style="margin-top: 10px; font-size: 0.9em; color: #64748b;">
                    ${Math.floor(Math.random() * 5 + 2)} incidentes activos
                </div>
            </div>
            <div class="area-card operaciones">
                <h3>⚙️ Operaciones TI</h3>
                <div style="font-size: 1.8em; font-weight: bold; color: #8b5cf6;">99.5%</div>
                <div>SLA Cumplimiento</div>
                <div style="margin-top: 10px; font-size: 0.9em; color: #64748b;">
                    ${incidentes.filter(i => i.severidad === 'S1').length} incidentes S1
                </div>
            </div>
        </div>
    </div>

    <div class="section">
        <h2>Servicios Críticos</h2>
        <table>
            <thead>
                <tr>
                    <th>Servicio</th>
                    <th>Área</th>
                    <th>SLA Objetivo</th>
                    <th>Cumplimiento Actual</th>
                    <th>Estado</th>
                    <th>Tendencia</th>
                </tr>
            </thead>
            <tbody>
                ${servicios.map(s => {
                  const cumplimiento = 98 + Math.random() * 2;
                  const status = cumplimiento >= 99 ? 'excellent' : cumplimiento >= 98.5 ? 'good' : cumplimiento >= 98 ? 'warning' : 'critical';
                  return `
                <tr>
                    <td><strong>${s.nombre}</strong></td>
                    <td>${s.departamento.charAt(0).toUpperCase() + s.departamento.slice(1)}</td>
                    <td>99.0%</td>
                    <td class="status-${status}">${cumplimiento.toFixed(1)}%</td>
                    <td>${s.estado.charAt(0).toUpperCase() + s.estado.slice(1)}</td>
                    <td>${Math.random() > 0.5 ? '📈 Mejorando' : '📊 Estable'}</td>
                </tr>`;
                }).join('')}
            </tbody>
        </table>
    </div>

    <div class="section">
        <h2>Recomendaciones Ejecutivas</h2>
        <ul style="line-height: 1.8; color: #374151;">
            <li><strong>Prioridad Alta:</strong> Implementar monitoreo proactivo en servicios con SLA < 98.5%</li>
            <li><strong>Optimización:</strong> Revisar procesos de escalamiento para incidentes S1</li>
            <li><strong>Inversión:</strong> Considerar actualización de infraestructura para área logística</li>
            <li><strong>Capacitación:</strong> Programa de mejora continua para equipos operativos</li>
        </ul>
    </div>

    <footer style="margin-top: 40px; text-align: center; color: #64748b; font-size: 0.9em;">
        <p>Reporte generado automáticamente por SIGSLA - ${new Date().toLocaleString('es-ES')}</p>
        <p>Confidencial - Solo para uso ejecutivo</p>
    </footer>
</body>
</html>`;
      
      const blob = new Blob([reportContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reporte-ejecutivo-sla-${new Date().toISOString().split('T')[0]}.html`;
      a.click();
      URL.revokeObjectURL(url);
      showNotification('success', '📋 Reporte ejecutivo generado');
    } else if (type === 'trimestral') {
      showNotification('info', '📊 Generando reporte trimestral...');
      setTimeout(() => {
        showNotification('success', '📋 Reporte trimestral ejecutivo listo');
      }, 2000);
    } else if (type === 'costos') {
      showNotification('info', '💰 Generando análisis de costos...');
      setTimeout(() => {
        showNotification('success', '📋 Reporte de costos y sanciones listo');
      }, 2000);
    }
  };

  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const menuItems = [
    { id: 'dashboard', icon: BarChart3, label: 'Dashboard Ejecutivo' },
    { id: 'sla', icon: TrendingUp, label: 'Detalle SLA / KPIs' },
    { id: 'pim', icon: Target, label: 'Planes de Mejora' },
    { id: 'sanciones', icon: Scale, label: 'Sanciones' },
    { id: 'reportes', icon: FileDown, label: 'Reportes Ejecutivos' }
  ];

  // Dashboard Ejecutivo Section
  const DashboardSection = () => (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-gray-900">Dashboard Ejecutivo</h1>
          <p className="text-gray-600 mt-2">Visión integral del cumplimiento SLA corporativo</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600 font-medium">Sistema Global Operativo</span>
        </div>
      </div>

      {/* Panel de Rendimiento Global */}
      <div className="bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">Rendimiento Global ERP</h2>
            <p className="text-blue-200">Cumplimiento SLA Consolidado</p>
          </div>
          <div className="text-right">
            <div className="text-5xl font-bold text-green-400">98.7%</div>
            <div className="text-blue-200 text-sm mt-2">↗️ +0.3% vs mes anterior</div>
          </div>
        </div>
        
        <div className="mt-8 grid grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-400">{servicios.length}</div>
            <div className="text-blue-200 text-sm">Servicios Activos</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400">1.8s</div>
            <div className="text-blue-200 text-sm">Tiempo Respuesta</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-400">{incidentes.filter(i => i.estado !== 'cerrado').length}</div>
            <div className="text-blue-200 text-sm">Incidentes Abiertos</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-400">$12.5K</div>
            <div className="text-blue-200 text-sm">Ahorro Mensual</div>
          </div>
        </div>
      </div>

      {/* Resumen por Área */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <AreaCard 
          title="💰 Finanzas" 
          sla="99.1%" 
          incidentes={incidentes.filter(i => i.severidad === 'S2').length}
          sanciones="$0"
          color="green"
          trend="up"
        />
        <AreaCard 
          title="🚚 Logística" 
          sla="98.9%" 
          incidentes={Math.floor(Math.random() * 5 + 2)}
          sanciones="$1,200"
          color="blue"
          trend="stable"
        />
        <AreaCard 
          title="⚙️ Operaciones TI" 
          sla="99.5%" 
          incidentes={incidentes.filter(i => i.severidad === 'S1').length}
          sanciones="$0"
          color="purple"
          trend="up"
        />
      </div>

      {/* Gráfico Comparativo */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-6">Cumplimiento Mensual por Área</h3>
        <ResponsiveContainer width="100%" height={350}>
          <ComposedChart data={[
            { mes: 'Jul', finanzas: 98.8, logistica: 98.5, operaciones: 99.2, objetivo: 99.0 },
            { mes: 'Ago', finanzas: 99.0, logistica: 98.7, operaciones: 99.3, objetivo: 99.0 },
            { mes: 'Sep', finanzas: 99.2, logistica: 98.9, operaciones: 99.4, objetivo: 99.0 },
            { mes: 'Oct', finanzas: 99.1, logistica: 98.9, operaciones: 99.5, objetivo: 99.0 }
          ]}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mes" />
            <YAxis domain={[98, 100]} />
            <Tooltip />
            <Bar dataKey="finanzas" fill="#10B981" name="Finanzas" />
            <Bar dataKey="logistica" fill="#2563EB" name="Logística" />
            <Bar dataKey="operaciones" fill="#8B5CF6" name="Operaciones TI" />
            <Line type="monotone" dataKey="objetivo" stroke="#DC2626" strokeWidth={3} strokeDasharray="5 5" name="Objetivo SLA" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Alertas Ejecutivas */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">🚨 Alertas Ejecutivas</h3>
        <div className="space-y-4">
          <div className="flex items-start gap-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <AlertTriangle className="w-6 h-6 text-red-600 mt-1" />
            <div>
              <h4 className="font-semibold text-red-800">Servicio Crítico Fuera de SLA</h4>
              <p className="text-red-700 text-sm">Módulo de Inventarios (Logística) - 97.8% cumplimiento</p>
              <p className="text-red-600 text-xs mt-1">Requiere atención inmediata - Impacto en cadena de suministro</p>
            </div>
          </div>
          
          <div className="flex items-start gap-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <Clock className="w-6 h-6 text-yellow-600 mt-1" />
            <div>
              <h4 className="font-semibold text-yellow-800">Tiempo de Respuesta Elevado</h4>
              <p className="text-yellow-700 text-sm">Servicios Financieros - Promedio 2.3s (Objetivo: <2s)</p>
              <p className="text-yellow-600 text-xs mt-1">Considerar optimización de infraestructura</p>
            </div>
          </div>
          
          <div className="flex items-start gap-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <CheckCircle2 className="w-6 h-6 text-green-600 mt-1" />
            <div>
              <h4 className="font-semibold text-green-800">Mejora Continua Exitosa</h4>
              <p className="text-green-700 text-sm">Operaciones TI superó objetivo mensual - 99.5% vs 99.0%</p>
              <p className="text-green-600 text-xs mt-1">Reconocer al equipo por excelencia operativa</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // SLA/KPIs Section
  const SLASection = () => (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Detalle de SLA / KPIs</h1>
      
      {/* KPIs Críticos Globales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard title="Disponibilidad Global" value="98.7%" change="+0.3%" color="green" />
        <KPICard title="Tiempo Respuesta" value="1.8s" change="-0.2s" color="blue" />
        <KPICard title="Incidentes Totales" value={incidentes.length.toString()} change="-12%" color="orange" />
        <KPICard title="Severidad Promedio" value="S2.1" change="Estable" color="purple" />
      </div>

      {/* Tabla General de SLAs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Tabla General de SLAs</h3>
        </div>
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Servicio</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Área</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Objetivo SLA</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Cumplimiento</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Tendencia</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Estado</th>
            </tr>
          </thead>
          <tbody>
            {servicios.map(servicio => {
              const cumplimiento = 98 + Math.random() * 2;
              const trend = Math.random() > 0.5 ? 'up' : 'down';
              return (
                <tr key={servicio.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="p-4 font-medium text-gray-800">{servicio.nombre}</td>
                  <td className="p-4 text-gray-600">{servicio.departamento.charAt(0).toUpperCase() + servicio.departamento.slice(1)}</td>
                  <td className="p-4 text-gray-600">99.0%</td>
                  <td className="p-4">
                    <span className={`font-semibold ${
                      cumplimiento >= 99 ? 'text-green-600' :
                      cumplimiento >= 98.5 ? 'text-blue-600' :
                      cumplimiento >= 98 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {cumplimiento.toFixed(1)}%
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`flex items-center gap-1 ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                      {trend === 'up' ? '📈' : '📉'} {trend === 'up' ? '+0.2%' : '-0.1%'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      servicio.estado === 'operativo' ? 'bg-green-100 text-green-700' :
                      servicio.estado === 'degradado' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {servicio.estado.charAt(0).toUpperCase() + servicio.estado.slice(1)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Gráfico de Evolución */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Evolución SLA (Últimos 6 meses)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={[
            { mes: 'May', global: 98.2, objetivo: 99.0 },
            { mes: 'Jun', global: 98.5, objetivo: 99.0 },
            { mes: 'Jul', global: 98.4, objetivo: 99.0 },
            { mes: 'Ago', global: 98.6, objetivo: 99.0 },
            { mes: 'Sep', global: 98.8, objetivo: 99.0 },
            { mes: 'Oct', global: 98.7, objetivo: 99.0 }
          ]}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mes" />
            <YAxis domain={[98, 100]} />
            <Tooltip />
            <Line type="monotone" dataKey="global" stroke="#2563EB" strokeWidth={3} name="SLA Global" />
            <Line type="monotone" dataKey="objetivo" stroke="#DC2626" strokeDasharray="5 5" strokeWidth={2} name="Objetivo" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  // PIM Section
  const PIMSection = () => (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Planes de Mejora (PIM)</h1>
      
      {/* PIM Activos */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">PIM Activos Pendientes de Aprobación</h3>
        <div className="space-y-4">
          {[
            { id: 'PIM-001', area: 'Logística', descripcion: 'Optimización de tiempos de respuesta en módulo de inventarios', fecha: '2024-10-15', progreso: 75 },
            { id: 'PIM-002', area: 'Finanzas', descripcion: 'Implementación de cache distribuido para reportes contables', fecha: '2024-10-20', progreso: 45 },
            { id: 'PIM-003', area: 'Operaciones', descripcion: 'Actualización de infraestructura de monitoreo', fecha: '2024-10-25', progreso: 90 }
          ].map(pim => (
            <div key={pim.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-semibold text-gray-800">{pim.id} - {pim.area}</h4>
                  <p className="text-gray-600 text-sm">{pim.descripcion}</p>
                  <p className="text-gray-500 text-xs mt-1">Fecha límite: {pim.fecha}</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleApprovePIM(pim.id, 'approve')}
                    className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                  >
                    <ThumbsUp className="w-4 h-4" />
                    Aprobar
                  </button>
                  <button 
                    onClick={() => handleApprovePIM(pim.id, 'reject')}
                    className="flex items-center gap-1 px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                  >
                    <ThumbsDown className="w-4 h-4" />
                    Rechazar
                  </button>
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-500" 
                  style={{width: `${pim.progreso}%`}}
                ></div>
              </div>
              <div className="text-right text-sm text-gray-500 mt-1">{pim.progreso}% completado</div>
            </div>
          ))}
        </div>
      </div>

      {/* Historial PIM */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Historial de PIM Completados</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={[
            { mes: 'Jul', completados: 3, aprobados: 2, rechazados: 1 },
            { mes: 'Ago', completados: 5, aprobados: 4, rechazados: 1 },
            { mes: 'Sep', completados: 4, aprobados: 3, rechazados: 1 },
            { mes: 'Oct', completados: 2, aprobados: 2, rechazados: 0 }
          ]}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mes" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="aprobados" fill="#10B981" name="Aprobados" />
            <Bar dataKey="rechazados" fill="#DC2626" name="Rechazados" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  // Sanciones Section
  const SancionesSection = () => (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Sanciones y Validaciones</h1>
      
      {/* Tabla de Sanciones */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Sanciones Pendientes de Validación</h3>
        </div>
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">ID</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Servicio</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Período</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Monto</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Responsable</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-700">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {[
              { id: 'SAN-001', servicio: 'Control de Inventarios', periodo: 'Oct 2024', monto: '$1,200', responsable: 'Logística', evidencia: true },
              { id: 'SAN-002', servicio: 'Módulo Contable', periodo: 'Sep 2024', monto: '$800', responsable: 'Finanzas', evidencia: true }
            ].map(sancion => (
              <tr key={sancion.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="p-4 font-mono text-sm">{sancion.id}</td>
                <td className="p-4 font-medium text-gray-800">{sancion.servicio}</td>
                <td className="p-4 text-gray-600">{sancion.periodo}</td>
                <td className="p-4 font-semibold text-red-600">{sancion.monto}</td>
                <td className="p-4 text-gray-600">{sancion.responsable}</td>
                <td className="p-4">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setShowModal(true)}
                      className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                    >
                      <Eye className="w-4 h-4" />
                      Ver Evidencia
                    </button>
                    <button 
                      onClick={() => handleValidateSanction(sancion.id, 'validate')}
                      className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Validar
                    </button>
                    <button 
                      onClick={() => handleValidateSanction(sancion.id, 'reject')}
                      className="flex items-center gap-1 px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                    >
                      <XCircle className="w-4 h-4" />
                      Rechazar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Resumen Anual */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Resumen Anual de Sanciones</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-red-50 rounded-lg">
              <span className="text-gray-700">Total Sanciones Aplicadas</span>
              <span className="font-bold text-red-600">$15,400</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
              <span className="text-gray-700">Sanciones Evitadas (PIM)</span>
              <span className="font-bold text-green-600">$28,600</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
              <span className="text-gray-700">ROI Mejoras</span>
              <span className="font-bold text-blue-600">185%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Sanciones por Área</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Logística', value: 60, fill: '#2563EB' },
                  { name: 'Finanzas', value: 25, fill: '#10B981' },
                  { name: 'Operaciones', value: 15, fill: '#8B5CF6' }
                ]}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label
              />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  // Reportes Section
  const ReportesSection = () => (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Reportes Ejecutivos</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">📊 Cumplimiento SLA</h3>
          <p className="text-gray-600 text-sm mb-4">Análisis integral por área con recomendaciones ejecutivas</p>
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span>Período:</span>
              <select className="border rounded px-2 py-1">
                <option>Mensual</option>
                <option>Trimestral</option>
                <option>Anual</option>
              </select>
            </div>
          </div>
          <button 
            onClick={() => handleGenerateExecutiveReport('sla')}
            className="w-full flex items-center justify-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-900 transition-colors"
          >
            <FileDown className="w-4 h-4" />
            Generar Reporte
          </button>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">🚨 Incidentes Críticos</h3>
          <p className="text-gray-600 text-sm mb-4">Resumen de incidentes S1 y su impacto en el negocio</p>
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span>Formato:</span>
              <select className="border rounded px-2 py-1">
                <option>PDF Ejecutivo</option>
                <option>Excel Detallado</option>
              </select>
            </div>
          </div>
          <button 
            onClick={() => handleGenerateExecutiveReport('trimestral')}
            className="w-full flex items-center justify-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Descargar
          </button>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">💰 Costos y Sanciones</h3>
          <p className="text-gray-600 text-sm mb-4">Análisis financiero de sanciones y ROI de mejoras</p>
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span>Incluir:</span>
              <select className="border rounded px-2 py-1">
                <option>Todo</option>
                <option>Solo Sanciones</option>
                <option>Solo ROI</option>
              </select>
            </div>
          </div>
          <button 
            onClick={() => handleGenerateExecutiveReport('costos')}
            className="w-full flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <DollarSign className="w-4 h-4" />
            Generar Análisis
          </button>
        </div>
      </div>

      {/* Programación Automática */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">📅 Programación Automática</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-700 mb-3">Reportes Semanales</h4>
            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm">Resumen ejecutivo SLA</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm">Alertas críticas</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded" />
                <span className="text-sm">Análisis de tendencias</span>
              </label>
            </div>
          </div>
          <div>
            <h4 className="font-medium text-gray-700 mb-3">Reportes Mensuales</h4>
            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm">Dashboard ejecutivo completo</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm">Análisis de costos</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded" />
                <span className="text-sm">Benchmarking sectorial</span>
              </label>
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
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-800 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando dashboard ejecutivo...</p>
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
            <div className="w-10 h-10 bg-gradient-to-br from-slate-800 to-blue-900 rounded-lg flex items-center justify-center">
              <UserCheck className="w-6 h-6 text-white" />
            </div>
            {sidebarOpen && (
              <div>
                <h2 className="font-bold text-gray-800">SIGSLA</h2>
                <p className="text-xs text-gray-500">Gerencia / CIO</p>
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
                  ? 'bg-gradient-to-r from-slate-50 to-blue-50 text-slate-800 font-medium'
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
              <p className="text-gray-500 text-sm">🧠 Rol: Gerencia / CIO</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-800">Chief Information Officer</p>
                  <p className="text-xs text-gray-500">{user}</p>
                </div>
                <div className="w-10 h-10 bg-gradient-to-br from-slate-800 to-blue-900 rounded-full flex items-center justify-center">
                  <UserCheck className="w-5 h-5 text-white" />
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
          {activeSection === 'sla' && <SLASection />}
          {activeSection === 'pim' && <PIMSection />}
          {activeSection === 'sanciones' && <SancionesSection />}
          {activeSection === 'reportes' && <ReportesSection />}
        </div>
      </main>

      {/* Modal de Evidencia */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Evidencia de Sanción</h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-800 mb-2">Detalles del Incumplimiento</h4>
                <p className="text-sm text-gray-600">Servicio: Control de Inventarios</p>
                <p className="text-sm text-gray-600">Período: Octubre 2024</p>
                <p className="text-sm text-gray-600">SLA Objetivo: 99.0%</p>
                <p className="text-sm text-gray-600">Cumplimiento Real: 97.8%</p>
              </div>
              
              <div className="bg-red-50 p-4 rounded-lg">
                <h4 className="font-medium text-red-800 mb-2">Impacto en el Negocio</h4>
                <ul className="text-sm text-red-700 space-y-1">
                  <li>• Retrasos en procesamiento de órdenes: 2.3 horas promedio</li>
                  <li>• Afectación a 847 transacciones</li>
                  <li>• Costo estimado de oportunidad: $3,200</li>
                </ul>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2">Acciones Correctivas Propuestas</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Implementación de cache distribuido</li>
                  <li>• Optimización de consultas de base de datos</li>
                  <li>• Monitoreo proactivo de rendimiento</li>
                </ul>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button 
                onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cerrar
              </button>
              <button 
                onClick={() => {
                  handleValidateSanction('SAN-001', 'validate');
                  setShowModal(false);
                }}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Validar Sanción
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
              {notification.type === 'error' && <XCircle className="w-5 h-5 text-red-600" />}
              {notification.type === 'info' && <Activity className="w-5 h-5 text-blue-600" />}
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

// Componentes auxiliares
const AreaCard = ({ title, sla, incidentes, sanciones, color, trend }: any) => {
  const colors = {
    green: 'from-green-50 to-emerald-50 border-green-200',
    blue: 'from-blue-50 to-indigo-50 border-blue-200',
    purple: 'from-purple-50 to-violet-50 border-purple-200'
  };

  return (
    <div className={`bg-gradient-to-br ${colors[color]} border rounded-xl p-6`}>
      <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-gray-600">SLA Cumplimiento</span>
          <span className={`font-bold text-xl ${color === 'green' ? 'text-green-600' : color === 'blue' ? 'text-blue-600' : 'text-purple-600'}`}>
            {sla}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Incidentes Abiertos</span>
          <span className="font-semibold text-orange-600">{incidentes}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Sanciones Aplicadas</span>
          <span className="font-semibold text-red-600">{sanciones}</span>
        </div>
        <div className="flex items-center gap-2 pt-2">
          <span className="text-sm text-gray-500">Tendencia:</span>
          <span className={`text-sm font-medium ${trend === 'up' ? 'text-green-600' : 'text-gray-600'}`}>
            {trend === 'up' ? '📈 Mejorando' : '📊 Estable'}
          </span>
        </div>
      </div>
    </div>
  );
};

const KPICard = ({ title, value, change, color }: any) => {
  const colors = {
    green: 'from-green-500 to-green-600',
    blue: 'from-blue-500 to-blue-600',
    orange: 'from-orange-500 to-orange-600',
    purple: 'from-purple-500 to-purple-600'
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-500 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold text-gray-800 mt-2">{value}</p>
          <p className={`text-sm mt-2 font-medium ${
            change.startsWith('+') || change === 'Estable' ? 'text-green-600' : 
            change.startsWith('-') ? 'text-red-600' : 'text-gray-600'
          }`}>
            {change}
          </p>
        </div>
        <div className={`w-12 h-12 bg-gradient-to-br ${colors[color]} rounded-lg flex items-center justify-center`}>
          <TrendingUp className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
};