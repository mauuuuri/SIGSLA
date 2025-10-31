import { supabase } from './supabaseClient'
import { ServicioERP, Incidente } from '../types/database'

export interface DashboardStats {
  totalServicios: number
  incidentesAbiertos: number
  disponibilidadPromedio: number
  incidentesS1: number
}

export interface ServicioConSLA extends ServicioERP {
  disponibilidad_pct?: number
  incidentes_mes?: number
  ultimo_incidente?: string
}

export const dashboardService = {
  async getStats(): Promise<DashboardStats> {
    try {
      // Total servicios
      const { count: totalServicios } = await supabase
        .from('servicios_erp')
        .select('*', { count: 'exact', head: true })

      // Incidentes abiertos
      const { count: incidentesAbiertos } = await supabase
        .from('incidentes')
        .select('*', { count: 'exact', head: true })
        .in('estado', ['abierto', 'en_progreso'])

      // Incidentes S1 del mes actual
      const inicioMes = new Date()
      inicioMes.setDate(1)
      inicioMes.setHours(0, 0, 0, 0)

      const { count: incidentesS1 } = await supabase
        .from('incidentes')
        .select('*', { count: 'exact', head: true })
        .eq('severidad', 'S1')
        .gte('tiempo_deteccion', inicioMes.toISOString())

      // Disponibilidad promedio (mock por ahora)
      const disponibilidadPromedio = 99.2

      return {
        totalServicios: totalServicios || 0,
        incidentesAbiertos: incidentesAbiertos || 0,
        disponibilidadPromedio,
        incidentesS1: incidentesS1 || 0
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
      return {
        totalServicios: 0,
        incidentesAbiertos: 0,
        disponibilidadPromedio: 0,
        incidentesS1: 0
      }
    }
  },

  async getServicios(): Promise<ServicioConSLA[]> {
    try {
      const { data: servicios, error } = await supabase
        .from('servicios_erp')
        .select('*')
        .order('nombre')

      if (error) throw error

      // Enriquecer con datos de SLA (mock por simplicidad)
      return servicios?.map(servicio => ({
        ...servicio,
        disponibilidad_pct: Math.random() * 5 + 95, // 95-100%
        incidentes_mes: Math.floor(Math.random() * 10),
        ultimo_incidente: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
      })) || []
    } catch (error) {
      console.error('Error fetching servicios:', error)
      return []
    }
  },

  async getIncidentesRecientes(): Promise<Incidente[]> {
    try {
      const { data, error } = await supabase
        .from('incidentes')
        .select(`
          *,
          servicios_erp!inner(nombre, departamento)
        `)
        .order('tiempo_deteccion', { ascending: false })
        .limit(10)

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error fetching incidentes:', error)
      return []
    }
  }
}