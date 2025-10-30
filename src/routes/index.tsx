import { createBrowserRouter } from 'react-router-dom'
import { AdminLayout } from '../layouts/AdminLayout'
import { OperationsLayout } from '../layouts/OperationsLayout'
import { FinanceLayout } from '../layouts/FinanceLayout'
import { LogisticsLayout } from '../layouts/LogisticsLayout'
import { ExecutiveLayout } from '../layouts/ExecutiveLayout'
import { AdminDashboard } from '../pages/admin/Dashboard'
import { AdminUsers } from '../pages/admin/Users'
import { AdminServices } from '../pages/admin/Services'
import { AdminIncidents } from '../pages/admin/Incidents'
import { AdminKPIs } from '../pages/admin/KPIs'
import { OperationsDashboard } from '../pages/operations/Dashboard'
import { FinanceDashboard } from '../pages/finance/Dashboard'
import { Login } from '../pages/Login'
import { ProtectedRoute } from '../components/ProtectedRoute'

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: 'dashboard', element: <AdminDashboard /> },
      { path: 'users', element: <AdminUsers /> },
      { path: 'services', element: <AdminServices /> },
      { path: 'incidents', element: <AdminIncidents /> },
      { path: 'kpis', element: <AdminKPIs /> }
    ]
  },
  {
    path: '/operations',
    element: (
      <ProtectedRoute>
        <OperationsLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: 'dashboard', element: <OperationsDashboard /> }
    ]
  },
  {
    path: '/finance',
    element: (
      <ProtectedRoute>
        <FinanceLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: 'dashboard', element: <FinanceDashboard /> }
    ]
  },
  {
    path: '/logistics',
    element: (
      <ProtectedRoute>
        <LogisticsLayout />
      </ProtectedRoute>
    ),
    children: []
  },
  {
    path: '/executive',
    element: (
      <ProtectedRoute>
        <ExecutiveLayout />
      </ProtectedRoute>
    ),
    children: []
  },
  {
    path: '/',
    element: <Login />
  }
])