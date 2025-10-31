import { supabase } from './supabaseClient'

export const createSampleData = async () => {
  try {
    // Crear servicios de ejemplo
    const servicios = [
      {
        nombre: 'Módulo Contable ERP',
        departamento: 'finanzas',
        descripcion: 'Sistema de registros contables y conciliaciones bancarias',
        estado: 'operativo'
      },
      {
        nombre: 'Cierre Mensual',
        departamento: 'finanzas', 
        descripcion: 'Proceso de consolidado y reportes de fin de mes',
        estado: 'operativo'
      },
      {
        nombre: 'Gestión de Pedidos ERP',
        departamento: 'logistica',
        descripcion: 'Sistema de altas y validación de pedidos de clientes',
        estado: 'operativo'
      },
      {
        nombre: 'Control de Inventarios',
        departamento: 'logistica',
        descripcion: 'Gestión de stock y sincronización con almacén físico',
        estado: 'degradado'
      }
    ]

    const { data: serviciosCreados, error: errorServicios } = await supabase
      .from('servicios_erp')
      .insert(servicios)
      .select()

    if (errorServicios) {
      console.error('Error creando servicios:', errorServicios)
      return
    }

    console.log('Servicios creados:', serviciosCreados)

    // Crear algunos incidentes de ejemplo
    if (serviciosCreados && serviciosCreados.length > 0) {
      const incidentes = [
        {
          servicio_id: serviciosCreados[0].id,
          severidad: 'S2',
          descripcion: 'Lentitud en la carga de reportes contables',
          estado: 'cerrado',
          tiempo_deteccion: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          tiempo_resolucion: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 45 * 60 * 1000).toISOString(),
          registrado_por: 'b2c322f9-ada5-4f21-bb99-cae37abc9028'
        },
        {
          servicio_id: serviciosCreados[2].id,
          severidad: 'S1',
          descripcion: 'Sistema de pedidos completamente inaccesible',
          estado: 'abierto',
          tiempo_deteccion: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          registrado_por: 'b2c322f9-ada5-4f21-bb99-cae37abc9028'
        }
      ]

      const { error: errorIncidentes } = await supabase
        .from('incidentes')
        .insert(incidentes)

      if (errorIncidentes) {
        console.error('Error creando incidentes:', errorIncidentes)
      } else {
        console.log('Incidentes de ejemplo creados')
      }
    }

    // Crear ventanas críticas de ejemplo
    if (serviciosCreados && serviciosCreados.length > 0) {
      const ventanas = [
        {
          servicio_id: serviciosCreados[0].id, // Módulo Contable
          dow: 1, // Lunes
          start_time: '08:00:00',
          end_time: '18:00:00'
        },
        {
          servicio_id: serviciosCreados[1].id, // Cierre Mensual
          dow: 5, // Viernes
          start_time: '14:00:00', 
          end_time: '23:59:59'
        }
      ]

      const { error: errorVentanas } = await supabase
        .from('ventanas_criticas_weekly')
        .insert(ventanas)

      if (errorVentanas) {
        console.error('Error creando ventanas críticas:', errorVentanas)
      } else {
        console.log('Ventanas críticas de ejemplo creadas')
      }
    }

  } catch (error) {
    console.error('Error general creando datos de ejemplo:', error)
  }
}