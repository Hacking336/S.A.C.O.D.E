import { Navigate } from 'react-router-dom'
import { useAuth } from '../data/authStore'

export function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { user } = useAuth()
  if (!user) {
    return <Navigate to="/admin/login" replace />
  }
  if (roles && roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to="/admin/login" replace />
  }
  return <>{children}</>
}