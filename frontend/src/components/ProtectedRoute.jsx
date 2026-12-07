
import { Navigate } from 'react-router-dom'

function ProtectedRoute({ allowedRole, children }) {
  const accessToken = localStorage.getItem('accessToken')
  const userRole = localStorage.getItem('userRole')

  if (!accessToken) {
    return <Navigate to={`/${allowedRole.toLowerCase()}/login`} replace />
  }

  if (userRole !== allowedRole) {
    return <Navigate to="/" replace />
  }

  return children
}

export default ProtectedRoute
