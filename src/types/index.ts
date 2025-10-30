export interface User {
  id: string
  email: string
  role: 'admin' | 'operations' | 'finance' | 'logistics' | 'executive'
  name: string
  created_at: string
}

export interface Service {
  id: string
  name: string
  department: string
  sla_target: number
  status: 'active' | 'inactive'
  created_at: string
}

export interface Incident {
  id: string
  service_id: string
  severity: 'S1' | 'S2'
  description: string
  status: 'open' | 'in_progress' | 'resolved'
  created_at: string
  resolved_at?: string
}