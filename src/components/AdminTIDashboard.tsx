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
import { createClient } from '@supabase/supabase-js';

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
  const [configModal, setConfigModal] = useState(false);
  const [configType, setConfigType] = useState('');
  const [configData, setConfigData] = useState<any>({});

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

  const sendCredentials = async (email: string, nombre: string, password: string) => {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_RESEND_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: 'SIGSLA <noreply@sigsla.com>',
          to: [email],
          subject: 'Invitación al Sistema SIGSLA',
          html: `
            <h2>¡Bienvenido al Sistema SIGSLA!</h2>
            <p>Hola ${nombre},</p>
            <p>Tu cuenta ha sido creada en el Sistema Interno de Gestión de SLA.</p>
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3>Credenciales de Acceso:</h3>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Contraseña:</strong> ${password}</p>
            </div>
            <p>Accede al sistema en:</p>
            <a href="${window.location.origin}" 
               style="background: #10B981; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
              Ingresar al Sistema
            </a>
            <p><strong>Importante:</strong> Cambia tu contraseña en el primer acceso.</p>
          `
        })
      });
      
      if (response.ok) {
        showNotification('success', `📧 Invitación enviada a ${email}`);
      } else {
        showNotification('error', '❌ Error al enviar invitación');
      }
    } catch (error) {
      showNotification('error', '❌ Error de conexión al enviar email');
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
        
        const password = (modal.querySelector('input[type="password"]') as HTMLInputElement)?.value;
        
        if (!password) {
          showNotification('error', '⚠️ La contraseña es obligatoria');
          return;
        }
        
        // Verificar PRIMERO si el email ya existe en la tabla usuarios
        const { data: existingUser, error: checkError } = await supabase
          .from('usuarios')
          .select('email')
          .eq('email', email)
          .maybeSingle();
          
        if (checkError && checkError.code !== 'PGRST116') {
          console.error('Error checking existing user:', checkError);
          showNotification('error', '❌ Error al verificar usuario');
          return;
        }
          
        if (existingUser) {
          showNotification('error', '⚠️ Este email ya está registrado en el sistema');
          return;
        }
        
        // Crear usuario en Supabase Auth usando Service Role
        const serviceSupabase = createClient(
          import.meta.env.VITE_SUPABASE_URL,
          import.meta.env.VITE_SUPABASE_SERVICE_KEY
        );
        
        const { data: authData, error: authError } = await serviceSupabase.auth.admin.createUser({
          email,
          password,
          email_confirm: true
        });
        
        if (authError) {
          console.error('Auth error:', authError);
          showNotification('error', '❌ Error al crear cuenta: ' + authError.message);
          return;
        }
        
        if (!authData?.user?.id) {
          showNotification('error', '❌ Error: No se pudo obtener ID de usuario');
          return;
        }
        
        // Usar upsert para manejar duplicados automáticamente
        const { error } = await supabase
          .from('usuarios')
          .upsert({
            user_id: authData.user.id,
            email: email,
            nombre: nombre,
            rol: rol,
            departamento: rol === 'finanzas' || rol === 'logistica' ? rol : null,
            pendiente_activacion: false
          }, {
            onConflict: 'user_id'
          });
          
        if (error) {
          console.error('Database error:', error);
          // Si falla, eliminar el usuario de Auth
          try {
            await serviceSupabase.auth.admin.deleteUser(authData.user.id);
          } catch (deleteError) {
            console.error('Error deleting auth user:', deleteError);
          }
          
          showNotification('error', '❌ Error al crear usuario: ' + error.message);
          return;
        }
        
        // Cerrar modal inmediatamente
        setShowModal(false);
        showNotification('success', '✅ Usuario creado correctamente');
        
        // Forzar recarga de datos
        setTimeout(async () => {
          await loadData();
        }, 100);
        
        // Enviar credenciales en segundo plano
        setTimeout(() => {
          sendCredentials(email, nombre, password);
        }, 500);
      } else if (modalType === 'newService') {
        const nombre = (modal.querySelector('input[type="text"]') as HTMLInputElement)?.value;
        const departamento = (modal.querySelector('select') as HTMLSelectElement)?.value;
        const descripcion = (modal.querySelector('textarea') as HTMLTextAreaElement)?.value;
        
        if (!nombre || !departamento || !descripcion) {
          showNotification('error', '⚠️ Por favor completa todos los campos');
          return;
        }
        
        const { error } = await supabase
          .from('servicios_erp')
          .insert({ 
            nombre,
            departamento,
            descripcion,
            estado: 'operativo'
          });
        
        if (error) {
          showNotification('error', '❌ Error al crear servicio: ' + error.message);
          return;
        }
        
        showNotification('success', '✅ Servicio creado correctamente');
        loadData();
        setShowModal(false);
      } else if (modalType === 'newIncident') {
        const descripcion = (modal.querySelector('textarea') as HTMLTextAreaElement)?.value;
        const severidad = (modal.querySelector('select') as HTMLSelectElement)?.value;
        const servicioId = (modal.querySelectorAll('select')[1] as HTMLSelectElement)?.value;
        
        if (!descripcion || !severidad || !servicioId) {
          showNotification('error', '⚠️ Por favor completa todos los campos');
          return;
        }
        
        try {
          // Usar UUID real del admin existente
          const adminUUID = 'b2c322f9-ada5-4f21-bb99-cae37abc9028';
          
          const incidentData = {
            descripcion: descripcion.trim(),
            severidad: severidad,
            servicio_id: parseInt(servicioId),
            estado: 'abierto',
            registrado_por: adminUUID,
            justificacion: severidad === 'S2' ? `Incidente S2: ${descripcion.trim()}` : null
          };
          
          const { data, error } = await supabase
            .from('incidentes')
            .insert(incidentData)
            .select();
          
          if (error) {
            console.error('Error detallado:', error);
            showNotification('error', `❌ Error: ${error.message}`);
            return;
          }
          
          showNotification('success', '✅ Incidente creado correctamente');
          loadData();
          setShowModal(false);
        } catch (err) {
          console.error('Error inesperado:', err);
          showNotification('error', '❌ Error inesperado al crear incidente');
        }
      } else if (modalType === 'editIncident' && selectedItem) {
        const descripcion = (modal.querySelector('textarea') as HTMLTextAreaElement)?.value;
        const severidad = (modal.querySelector('select') as HTMLSelectElement)?.value;
        const servicioId = (modal.querySelectorAll('select')[1] as HTMLSelectElement)?.value;
        
        try {
          const updateData = {
            descripcion: descripcion?.trim() || selectedItem.descripcion,
            severidad: severidad || selectedItem.severidad,
            servicio_id: servicioId ? parseInt(servicioId) : selectedItem.servicio_id
          };
          
          const { error } = await supabase
            .from('incidentes')
            .update(updateData)
            .eq('id', selectedItem.id);
          
          if (error) {
            console.error('Error al actualizar:', error);
            showNotification('error', `❌ Error: ${error.message}`);
            return;
          }
          
          showNotification('success', '✅ Incidente actualizado correctamente');
          loadData();
          setShowModal(false);
        } catch (err) {
          console.error('Error inesperado:', err);
          showNotification('error', '❌ Error inesperado al actualizar');
        }
      } else if (modalType === 'editService' && selectedItem) {
        const nombre = (modal.querySelector('input[type="text"]') as HTMLInputElement)?.value;
        const departamento = (modal.querySelector('select') as HTMLSelectElement)?.value;
        const descripcion = (modal.querySelector('textarea') as HTMLTextAreaElement)?.value;
        
        const { error } = await supabase
          .from('servicios_erp')
          .update({ 
            nombre: nombre || selectedItem.nombre,
            departamento: departamento || selectedItem.departamento,
            descripcion: descripcion || selectedItem.descripcion
          })
          .eq('id', selectedItem.id);
        
        if (error) {
          showNotification('error', '❌ Error al actualizar servicio: ' + error.message);
          return;
        }
        
        showNotification('success', '✅ Servicio actualizado correctamente');
        loadData();
        setShowModal(false);
      } else {
        showNotification('info', '🔧 Funcionalidad en desarrollo');
        setShowModal(false);
      }
    } catch (error) {
      console.error('Error:', error);
      showNotification('error', '❌ Error al guardar: ' + (error as Error).message);
      // NO cerrar modal en caso de error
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
        const { data, error } = await supabase
          .rpc('close_incidente', {
            incidente_id: parseInt(incidenteId)
          });
        
        if (error) {
          console.error('Error al cerrar incidente:', error);
          showNotification('error', `❌ Error: ${error.message}`);
          return;
        }
        
        console.log('Incidente cerrado:', data);
        loadData();
        showNotification('success', '✅ Incidente cerrado correctamente');
      } catch (error) {
        console.error('Error inesperado:', error);
        showNotification('error', '❌ Error inesperado al cerrar incidente');
      }
    }
  };

  const handleDeleteIncident = async (incidenteId: string) => {
    if (confirm('¿Estás seguro de eliminar este incidente? Esta acción no se puede deshacer.')) {
      try {
        await supabase
          .from('incidentes')
          .delete()
          .eq('id', incidenteId);
        loadData();
        showNotification('success', '✅ Incidente eliminado correctamente');
      } catch (error) {
        showNotification('error', '❌ Error al eliminar incidente');
      }
    }
  };

  const handleExportData = () => {
    const htmlContent = `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Reporte SIGSLA - ${new Date().toLocaleDateString('es-ES')}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h1 { color: #2563eb; text-align: center; }
        h2 { color: #374151; border-bottom: 2px solid #e5e7eb; padding-bottom: 5px; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th { background-color: #f3f4f6; color: #374151; padding: 12px; text-align: left; border: 1px solid #d1d5db; }
        td { padding: 10px; border: 1px solid #d1d5db; }
        tr:nth-child(even) { background-color: #f9fafb; }
        .resumen { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin: 20px 0; }
        .metric-card { background: #f3f4f6; padding: 15px; border-radius: 8px; text-align: center; }
        .metric-value { font-size: 24px; font-weight: bold; color: #2563eb; }
        .estado-activo { color: #059669; font-weight: bold; }
        .estado-pendiente { color: #d97706; font-weight: bold; }
        .severidad-s1 { color: #dc2626; font-weight: bold; }
        .severidad-s2 { color: #ea580c; font-weight: bold; }
    </style>
</head>
<body>
    <h1>📊 REPORTE SISTEMA SIGSLA</h1>
    <p><strong>Fecha de Generación:</strong> ${new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
    
    <h2>📈 Resumen Ejecutivo</h2>
    <div class="resumen">
        <div class="metric-card">
            <div class="metric-value">${usuarios.length}</div>
            <div>Usuarios Totales</div>
        </div>
        <div class="metric-card">
            <div class="metric-value">${servicios.length}</div>
            <div>Servicios ERP</div>
        </div>
        <div class="metric-card">
            <div class="metric-value">${incidentes.length}</div>
            <div>Incidentes Totales</div>
        </div>
        <div class="metric-card">
            <div class="metric-value">99.2%</div>
            <div>Disponibilidad</div>
        </div>
    </div>

    <h2>👥 Usuarios del Sistema</h2>
    <table>
        <thead>
            <tr>
                <th>Nombre Completo</th>
                <th>Correo Electrónico</th>
                <th>Rol</th>
                <th>Departamento</th>
                <th>Estado</th>
                <th>Fecha de Creación</th>
            </tr>
        </thead>
        <tbody>
            ${usuarios.map(u => `
            <tr>
                <td>${u.nombre || 'Sin nombre'}</td>
                <td>${u.email}</td>
                <td>${u.rol.charAt(0).toUpperCase() + u.rol.slice(1)}</td>
                <td>${u.departamento ? u.departamento.charAt(0).toUpperCase() + u.departamento.slice(1) : 'N/A'}</td>
                <td class="${u.pendiente_activacion ? 'estado-pendiente' : 'estado-activo'}">
                    ${u.pendiente_activacion ? 'Pendiente' : 'Activo'}
                </td>
                <td>${new Date(u.creado_en).toLocaleDateString('es-ES')}</td>
            </tr>`).join('')}
        </tbody>
    </table>

    <h2>🖥️ Servicios ERP</h2>
    <table>
        <thead>
            <tr>
                <th>Nombre del Servicio</th>
                <th>Departamento</th>
                <th>Estado Actual</th>
                <th>Descripción</th>
                <th>Fecha de Creación</th>
            </tr>
        </thead>
        <tbody>
            ${servicios.map(s => `
            <tr>
                <td><strong>${s.nombre}</strong></td>
                <td>${s.departamento.charAt(0).toUpperCase() + s.departamento.slice(1)}</td>
                <td><span class="estado-${s.estado}">${s.estado.charAt(0).toUpperCase() + s.estado.slice(1)}</span></td>
                <td>${s.descripcion}</td>
                <td>${new Date(s.creado_en).toLocaleDateString('es-ES')}</td>
            </tr>`).join('')}
        </tbody>
    </table>

    <h2>🚨 Incidentes Registrados</h2>
    <table>
        <thead>
            <tr>
                <th>ID</th>
                <th>Descripción del Incidente</th>
                <th>Severidad</th>
                <th>Estado</th>
                <th>ID Servicio</th>
                <th>Fecha de Registro</th>
                <th>Registrado Por</th>
            </tr>
        </thead>
        <tbody>
            ${incidentes.map(i => `
            <tr>
                <td><code>${i.id}</code></td>
                <td>${i.descripcion}</td>
                <td class="severidad-${i.severidad}">${i.severidad.toUpperCase()}</td>
                <td>${i.estado.replace('_', ' ').charAt(0).toUpperCase() + i.estado.replace('_', ' ').slice(1)}</td>
                <td>${i.servicio_id}</td>
                <td>${new Date(i.creado_en).toLocaleDateString('es-ES')}</td>
                <td>${i.registrado_por}</td>
            </tr>`).join('')}
        </tbody>
    </table>

    <h2>📊 Métricas por Categoría</h2>
    <table>
        <thead>
            <tr>
                <th>Categoría</th>
                <th>Subcategoría</th>
                <th>Cantidad</th>
                <th>Porcentaje</th>
            </tr>
        </thead>
        <tbody>
            <tr><td rowspan="5"><strong>Usuarios por Rol</strong></td><td>Administrador</td><td>${usuarios.filter(u => u.rol === 'admin').length}</td><td>${((usuarios.filter(u => u.rol === 'admin').length / usuarios.length) * 100).toFixed(1)}%</td></tr>
            <tr><td>Operaciones</td><td>${usuarios.filter(u => u.rol === 'operaciones').length}</td><td>${((usuarios.filter(u => u.rol === 'operaciones').length / usuarios.length) * 100).toFixed(1)}%</td></tr>
            <tr><td>Finanzas</td><td>${usuarios.filter(u => u.rol === 'finanzas').length}</td><td>${((usuarios.filter(u => u.rol === 'finanzas').length / usuarios.length) * 100).toFixed(1)}%</td></tr>
            <tr><td>Logística</td><td>${usuarios.filter(u => u.rol === 'logistica').length}</td><td>${((usuarios.filter(u => u.rol === 'logistica').length / usuarios.length) * 100).toFixed(1)}%</td></tr>
            <tr><td>Gerencia</td><td>${usuarios.filter(u => u.rol === 'gerencia').length}</td><td>${((usuarios.filter(u => u.rol === 'gerencia').length / usuarios.length) * 100).toFixed(1)}%</td></tr>
            <tr><td rowspan="2"><strong>Servicios por Depto.</strong></td><td>Finanzas</td><td>${servicios.filter(s => s.departamento === 'finanzas').length}</td><td>${((servicios.filter(s => s.departamento === 'finanzas').length / servicios.length) * 100).toFixed(1)}%</td></tr>
            <tr><td>Logística</td><td>${servicios.filter(s => s.departamento === 'logistica').length}</td><td>${((servicios.filter(s => s.departamento === 'logistica').length / servicios.length) * 100).toFixed(1)}%</td></tr>
            <tr><td rowspan="3"><strong>Incidentes por Estado</strong></td><td>Abierto</td><td>${incidentes.filter(i => i.estado === 'abierto').length}</td><td>${incidentes.length > 0 ? ((incidentes.filter(i => i.estado === 'abierto').length / incidentes.length) * 100).toFixed(1) : 0}%</td></tr>
            <tr><td>En Progreso</td><td>${incidentes.filter(i => i.estado === 'en_progreso').length}</td><td>${incidentes.length > 0 ? ((incidentes.filter(i => i.estado === 'en_progreso').length / incidentes.length) * 100).toFixed(1) : 0}%</td></tr>
            <tr><td>Cerrado</td><td>${incidentes.filter(i => i.estado === 'cerrado').length}</td><td>${incidentes.length > 0 ? ((incidentes.filter(i => i.estado === 'cerrado').length / incidentes.length) * 100).toFixed(1) : 0}%</td></tr>
        </tbody>
    </table>

    <footer style="margin-top: 40px; text-align: center; color: #6b7280; font-size: 12px;">
        <p>Reporte generado por SIGSLA - Sistema Interno de Gestión de Acuerdos de Nivel de Servicio</p>
        <p>Comercializadora Global S.A. - ${new Date().getFullYear()}</p>
    </footer>
</body>
</html>`;
    
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte-sigsla-${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification('success', '📋 Reporte en tablas exportado correctamente');
  };

  const handleEditConfig = (type: string) => {
    setConfigType(type);
    setConfigModal(true);
  };

  const handleSaveConfig = async () => {
    if (configModal) {
      const modal = document.querySelector('.fixed.inset-0');
      if (modal && configType === 'ventana') {
        const inicio = (modal.querySelector('input[type="time"]:first-of-type') as HTMLInputElement)?.value;
        const fin = (modal.querySelector('input[type="time"]:last-of-type') as HTMLInputElement)?.value;
        
        // Capturar días seleccionados
        const checkboxes = modal.querySelectorAll('input[type="checkbox"]');
        const diasSeleccionados: string[] = [];
        checkboxes.forEach((checkbox, index) => {
          const input = checkbox as HTMLInputElement;
          if (input.checked) {
            const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
            diasSeleccionados.push(dias[index]);
          }
        });
        
        // Guardar en estado local para persistir cambios
        setConfigData(prev => ({
          ...prev,
          ventana_inicio: inicio,
          ventana_fin: fin,
          dias_semana: diasSeleccionados
        }));
        
        showNotification('success', `⚙️ Ventana crítica actualizada: ${inicio} - ${fin}\nDías: ${diasSeleccionados.join(', ')}`);
        setConfigModal(false);
      } else {
        const orgName = (modal?.querySelector('input[type="text"]') as HTMLInputElement)?.value;
        const emailNotif = (modal?.querySelector('input[type="email"]') as HTMLInputElement)?.value;
        
        // Guardar configuración general
        setConfigData(prev => ({
          ...prev,
          organizacion: orgName,
          email_notificaciones: emailNotif
        }));
        
        showNotification('success', '⚙️ Configuración general guardada correctamente');
        setConfigModal(false);
      }
    } else {
      showNotification('success', '⚙️ Configuración guardada correctamente');
    }
  };

  const handleFilter = () => {
    alert('Abriendo filtros...');
  };

  const handleGenerateReport = (type: string) => {
    if (type === 'sla') {
      const slaReport = `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Reporte SLA Mensual - ${new Date().toLocaleDateString('es-ES')}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h1 { color: #2563eb; text-align: center; }
        .metric { background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 10px 0; }
        .metric-value { font-size: 24px; font-weight: bold; color: #2563eb; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { padding: 12px; border: 1px solid #d1d5db; text-align: left; }
        th { background-color: #f3f4f6; }
    </style>
</head>
<body>
    <h1>📊 REPORTE SLA MENSUAL</h1>
    <p><strong>Período:</strong> ${new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}</p>
    
    <div class="metric">
        <div class="metric-value">99.2%</div>
        <div>Disponibilidad General</div>
    </div>
    
    <h2>Cumplimiento por Servicio</h2>
    <table>
        <thead>
            <tr><th>Servicio</th><th>Departamento</th><th>Disponibilidad</th><th>Estado</th></tr>
        </thead>
        <tbody>
            ${servicios.map(s => `
            <tr>
                <td>${s.nombre}</td>
                <td>${s.departamento}</td>
                <td>99.${Math.floor(Math.random() * 9)}%</td>
                <td>${s.estado}</td>
            </tr>`).join('')}
        </tbody>
    </table>
</body>
</html>`;
      
      const blob = new Blob([slaReport], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reporte-sla-${new Date().toISOString().split('T')[0]}.html`;
      a.click();
      URL.revokeObjectURL(url);
      showNotification('success', '📋 Reporte SLA generado correctamente');
    } else if (type === 'incidents') {
      const incidentsReport = `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Análisis de Incidentes - ${new Date().toLocaleDateString('es-ES')}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h1 { color: #dc2626; text-align: center; }
        .metric { background: #fef2f2; padding: 15px; border-radius: 8px; margin: 10px 0; }
        .metric-value { font-size: 24px; font-weight: bold; color: #dc2626; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { padding: 12px; border: 1px solid #d1d5db; text-align: left; }
        th { background-color: #f3f4f6; }
        .s1 { color: #dc2626; font-weight: bold; }
        .s2 { color: #ea580c; font-weight: bold; }
    </style>
</head>
<body>
    <h1>🚨 ANÁLISIS DE INCIDENTES</h1>
    <p><strong>Período:</strong> ${new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}</p>
    
    <div class="metric">
        <div class="metric-value">${incidentes.length}</div>
        <div>Total de Incidentes</div>
    </div>
    
    <h2>Detalle de Incidentes</h2>
    <table>
        <thead>
            <tr><th>ID</th><th>Descripción</th><th>Severidad</th><th>Estado</th><th>Fecha</th></tr>
        </thead>
        <tbody>
            ${incidentes.map(i => `
            <tr>
                <td>${i.id}</td>
                <td>${i.descripcion}</td>
                <td class="${i.severidad}">${i.severidad.toUpperCase()}</td>
                <td>${i.estado}</td>
                <td>${new Date(i.creado_en).toLocaleDateString('es-ES')}</td>
            </tr>`).join('')}
        </tbody>
    </table>
    
    <h2>Estadísticas</h2>
    <p><strong>Incidentes S1:</strong> ${incidentes.filter(i => i.severidad === 'S1').length}</p>
    <p><strong>Incidentes S2:</strong> ${incidentes.filter(i => i.severidad === 'S2').length}</p>
    <p><strong>Incidentes Abiertos:</strong> ${incidentes.filter(i => i.estado === 'abierto').length}</p>
    <p><strong>Incidentes Cerrados:</strong> ${incidentes.filter(i => i.estado === 'cerrado').length}</p>
</body>
</html>`;
      
      const blob = new Blob([incidentsReport], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analisis-incidentes-${new Date().toISOString().split('T')[0]}.html`;
      a.click();
      URL.revokeObjectURL(url);
      showNotification('success', '📋 Análisis de incidentes generado correctamente');
    }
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
                      onClick={() => {
                        if (confirm('¿Estás seguro de eliminar este usuario?')) {
                          supabase.from('usuarios').delete().eq('user_id', usuario.user_id)
                            .then(() => {
                              showNotification('success', '✅ Usuario eliminado correctamente');
                              loadData();
                            })
                            .catch(() => showNotification('error', '❌ Error al eliminar usuario'));
                        }
                      }}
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
              <div className="flex gap-2">
                <button 
                  onClick={() => handleEditService(servicio)}
                  className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors"
                  title="Editar servicio"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => {
                    if (confirm(`¿Eliminar el servicio "${servicio.nombre}"?`)) {
                      supabase.from('servicios_erp').delete().eq('id', servicio.id)
                        .then(() => {
                          showNotification('success', '✅ Servicio eliminado');
                          loadData();
                        })
                        .catch(() => showNotification('error', '❌ Error al eliminar'));
                    }
                  }}
                  className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                  title="Eliminar servicio"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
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
        <button 
          onClick={handleNewIncident}
          className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-orange-600 text-white px-4 py-2 rounded-lg hover:from-red-700 hover:to-orange-700 transition-all shadow-lg"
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
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleEditIncident(incidente)}
                      className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Editar incidente"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    {incidente.estado !== 'cerrado' && (
                      <button 
                        onClick={() => handleCloseIncident(incidente.id)}
                        className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-lg transition-colors"
                        title="Cerrar incidente"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </button>
                    )}
                    <button 
                      onClick={() => handleDeleteIncident(incidente.id)}
                      className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
                      title="Eliminar incidente"
                    >
                      <Trash2 className="w-4 h-4" />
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

  // Reportes Section
  const ReportesSection = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Reportes y Análisis</h1>
        <button 
          onClick={handleExportData}
          className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg"
        >
          <Download className="w-5 h-5" />
          Exportar en Tablas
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
          <button 
            onClick={() => handleGenerateReport('sla')}
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left transition-colors"
          >
            <div className="font-medium text-gray-800">Reporte SLA Mensual</div>
            <div className="text-sm text-gray-500">Cumplimiento de acuerdos por servicio</div>
          </button>
          <button 
            onClick={() => handleGenerateReport('incidents')}
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left transition-colors"
          >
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
              <input 
                type="text" 
                defaultValue={configData.organizacion || "Comercializadora Global S.A."} 
                className="w-full p-3 border border-gray-200 rounded-lg" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email de Notificaciones</label>
              <input 
                type="email" 
                defaultValue={configData.email_notificaciones || "admin@empresa.com"} 
                className="w-full p-3 border border-gray-200 rounded-lg" 
              />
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
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Ventanas Críticas</h3>
          <button 
            onClick={handleSaveConfig}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Guardar Cambios
          </button>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
            <div>
              <div className="font-medium">
                {configData.dias_semana ? configData.dias_semana.join(', ') : 'Lunes a Viernes'}
              </div>
              <div className="text-sm text-gray-500">
                {configData.ventana_inicio || '08:00'} - {configData.ventana_fin || '18:00'}
              </div>
            </div>
            <button 
              onClick={() => handleEditConfig('ventana')}
              className="text-blue-600 hover:text-blue-800"
            >
              Editar
            </button>
          </div>
          <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
            <div>
              <div className="font-medium">Cierre Mensual</div>
              <div className="text-sm text-gray-500">Último día del mes: 06:00 - 12:00</div>
            </div>
            <button 
              onClick={() => handleEditConfig('ventana')}
              className="text-blue-600 hover:text-blue-800"
            >
              Editar
            </button>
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
                onClick={() => {
                  const notifs = [
                    '🔴 Incidente S1 abierto en Módulo Contable',
                    '🟡 Degradación en Control de Inventarios', 
                    '✅ Incidente cerrado en Gestión de Pedidos'
                  ];
                  showNotification('info', `📢 Notificaciones:\n${notifs.join('\n')}`);
                }}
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
                {modalType === 'newIncident' && 'Nuevo Incidente'}
                {modalType === 'editIncident' && 'Editar Incidente'}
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
                  {modalType === 'newUser' && (
                    <input 
                      type="password" 
                      placeholder="Contraseña temporal" 
                      className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
                    />
                  )}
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
                  <select 
                    defaultValue={selectedItem?.departamento || 'finanzas'}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
                  >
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
              
              {(modalType === 'newIncident' || modalType === 'editIncident') && (
                <>
                  <textarea 
                    placeholder="Descripción del incidente" 
                    defaultValue={selectedItem?.descripcion || ''}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 h-24 resize-none"
                  />
                  <select 
                    defaultValue={selectedItem?.severidad || 'S2'}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
                  >
                    <option value="S1">S1 - Crítico</option>
                    <option value="S2">S2 - Alto</option>
                  </select>
                  <select 
                    defaultValue={selectedItem?.servicio_id || ''}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
                  >
                    <option value="">Seleccionar servicio</option>
                    {servicios.map(servicio => (
                      <option key={servicio.id} value={servicio.id}>
                        {servicio.nombre} - {servicio.departamento}
                      </option>
                    ))}
                  </select>
                  <div className="text-xs text-gray-500 mt-2">
                    ℹ️ Los incidentes S2 requieren justificación automática
                  </div>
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

      {/* Modal de Configuración */}
      {configModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Editar Ventana Crítica</h3>
              <button 
                onClick={() => setConfigModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Hora de Inicio</label>
                <input 
                  type="time" 
                  defaultValue={configData.ventana_inicio || "08:00"}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Hora de Fin</label>
                <input 
                  type="time" 
                  defaultValue={configData.ventana_fin || "18:00"}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Días de la Semana</label>
                <div className="grid grid-cols-2 gap-2">
                  {['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'].map(dia => {
                    const isChecked = configData.dias_semana 
                      ? configData.dias_semana.includes(dia)
                      : dia !== 'Sábado'; // Por defecto todos excepto sábado
                    
                    return (
                      <label key={dia} className="flex items-center">
                        <input 
                          type="checkbox" 
                          defaultChecked={isChecked}
                          className="mr-2 text-blue-600 focus:ring-blue-500" 
                        />
                        <span className="text-sm">{dia}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button 
                onClick={() => setConfigModal(false)}
                className="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSaveConfig}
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