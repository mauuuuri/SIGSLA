import { motion } from 'framer-motion'
import { 
  ExclamationTriangleIcon, 
  ClockIcon, 
  CheckCircleIcon,
  XCircleIcon 
} from '@heroicons/react/24/outline'

export const AdminDashboard = () => {
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.5,
        type: "spring"
      }
    })
  }

  const kpiCards = [
    { title: 'Total Servicios', value: '24', subtitle: '22 Activos, 2 Inactivos', color: 'blue', icon: CheckCircleIcon },
    { title: 'Incidentes Críticos', value: '3', subtitle: 'S1: 1, S2: 2', color: 'red', icon: ExclamationTriangleIcon },
    { title: 'SLA Global', value: '98.5%', subtitle: 'Meta: 99%', color: 'green', icon: CheckCircleIcon },
    { title: 'Sanciones Pendientes', value: '2', subtitle: 'Requieren aprobación', color: 'orange', icon: ClockIcon }
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <motion.h1 
          className="text-3xl font-bold text-gray-800"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          Dashboard Administrativo
        </motion.h1>
        
        <motion.div 
          className="bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-3 rounded-xl shadow-lg"
          animate={{ 
            boxShadow: ['0 4px 6px rgba(239, 68, 68, 0.3)', '0 8px 25px rgba(239, 68, 68, 0.4)', '0 4px 6px rgba(239, 68, 68, 0.3)'] 
          }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <div className="flex items-center space-x-2">
            <ExclamationTriangleIcon className="h-5 w-5" />
            <span className="font-medium">Ventana Crítica: Cierre Mensual (2h restantes)</span>
          </div>
        </motion.div>
      </div>
      
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {kpiCards.map((card, index) => {
          const Icon = card.icon
          const colorClasses = {
            blue: 'from-blue-500 to-blue-600 text-blue-600',
            red: 'from-red-500 to-red-600 text-red-600',
            green: 'from-green-500 to-green-600 text-green-600',
            orange: 'from-orange-500 to-orange-600 text-orange-600'
          }
          
          return (
            <motion.div
              key={index}
              custom={index}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              whileHover={{ y: -5, scale: 1.02 }}
              className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-r ${colorClasses[card.color as keyof typeof colorClasses].split(' ').slice(0, 2).join(' ')} bg-opacity-10`}>
                  <Icon className={`h-6 w-6 ${colorClasses[card.color as keyof typeof colorClasses].split(' ')[2]}`} />
                </div>
              </div>
              <h3 className="text-sm font-medium text-gray-600 mb-2">{card.title}</h3>
              <motion.p 
                className={`text-3xl font-bold ${colorClasses[card.color as keyof typeof colorClasses].split(' ')[2]} mb-1`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.1 + 0.3, type: "spring" }}
              >
                {card.value}
              </motion.p>
              <p className="text-xs text-gray-500">{card.subtitle}</p>
            </motion.div>
          )
        })}
      </div>

      {/* Gráficos y alertas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div 
          className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="text-lg font-semibold mb-6 text-gray-800">Incidentes Recientes</h3>
          <div className="space-y-4">
            <motion.div 
              className="flex justify-between items-center p-4 bg-gradient-to-r from-red-50 to-red-100 rounded-xl border-l-4 border-red-500"
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-center space-x-3">
                <XCircleIcon className="h-5 w-5 text-red-500" />
                <div>
                  <p className="font-medium text-gray-800">ERP Finanzas - Indisponible</p>
                  <p className="text-sm text-gray-600">S1 - Hace 2h</p>
                </div>
              </div>
              <motion.span 
                className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-medium"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
              >
                CRÍTICO
              </motion.span>
            </motion.div>
            
            <motion.div 
              className="flex justify-between items-center p-4 bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-xl border-l-4 border-yellow-500"
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-center space-x-3">
                <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />
                <div>
                  <p className="font-medium text-gray-800">Sistema Logística - Lento</p>
                  <p className="text-sm text-gray-600">S2 - Hace 4h</p>
                </div>
              </div>
              <span className="bg-yellow-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                ALTO
              </span>
            </motion.div>
          </div>
        </motion.div>

        <motion.div 
          className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h3 className="text-lg font-semibold mb-6 text-gray-800">Estado de Servicios Críticos</h3>
          <div className="space-y-4">
            {[
              { name: 'ERP Finanzas', status: 'INACTIVO', color: 'red', icon: XCircleIcon },
              { name: 'ERP Logística', status: 'DEGRADADO', color: 'yellow', icon: ExclamationTriangleIcon },
              { name: 'Sistema Operaciones', status: 'ACTIVO', color: 'green', icon: CheckCircleIcon }
            ].map((service, index) => {
              const Icon = service.icon
              return (
                <motion.div 
                  key={index}
                  className="flex justify-between items-center p-3 rounded-xl hover:bg-gray-50 transition-colors"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`h-5 w-5 text-${service.color}-500`} />
                    <span className="font-medium text-gray-800">{service.name}</span>
                  </div>
                  <span className={`bg-${service.color}-500 text-white px-3 py-1 rounded-full text-xs font-medium`}>
                    {service.status}
                  </span>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      </div>
    </div>
  )
}