import { RouterProvider } from 'react-router-dom'
import { router } from './routes'
import { useAuth } from './hooks/useAuth'

function App() {
  useAuth() // Inicializar autenticación
  
  return <RouterProvider router={router} />
}

export default App
