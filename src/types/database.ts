export type RoleEnum = 'admin' | 'operaciones' | 'finanzas' | 'logistica' | 'gerencia'
export type SeveridadEnum = 'S1' | 'S2'
export type EstadoIncidenteEnum = 'abierto' | 'en_progreso' | 'mitigado' | 'cerrado'

export interface Usuario {
  id: string
  user_id: string
  email: string
  nombre?: string
  rol: RoleEnum
  departamento?: string
  activo: boolean
  created_at: string
  updated_at: string
}

export interface ServicioERP {
  id: number
  nombre: string
  departamento: 'finanzas' | 'logistica'
  descripcion?: string
  estado: 'operativo' | 'degradado' | 'caido'
  creado_en: string
}

export interface Incidente {
  id: number
  servicio_id: number
  severidad: SeveridadEnum
  descripcion: string
  justificacion?: string
  estado: EstadoIncidenteEnum
  tiempo_deteccion: string
  tiempo_resolucion?: string
  duracion_minutos?: number
  registrado_por: string
  creado_en: string
}