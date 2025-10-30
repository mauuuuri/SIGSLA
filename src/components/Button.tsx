import { motion } from 'framer-motion'

interface ButtonProps {
  children: React.ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'danger' | 'success'
  className?: string
  icon?: React.ReactNode
  loading?: boolean
}

export const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  className = '', 
  icon,
  loading = false 
}: ButtonProps) => {
  const baseClasses = 'px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2 relative overflow-hidden'
  
  const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl',
    secondary: 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300',
    danger: 'bg-red-600 text-white hover:bg-red-700 shadow-lg hover:shadow-xl',
    success: 'bg-green-600 text-white hover:bg-green-700 shadow-lg hover:shadow-xl'
  }
  
  return (
    <motion.button 
      onClick={onClick} 
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      disabled={loading}
    >
      {loading && (
        <motion.div
          className="absolute inset-0 bg-white bg-opacity-20"
          animate={{ x: ['-100%', '100%'] }}
          transition={{ repeat: Infinity, duration: 1 }}
        />
      )}
      {icon && <span>{icon}</span>}
      <span>{children}</span>
    </motion.button>
  )
}