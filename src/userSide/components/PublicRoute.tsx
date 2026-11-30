import type { FC, ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

interface PublicRouteProps {
  children: ReactNode
}

const PublicRoute: FC<PublicRouteProps> = ({ children }) => {
  const auth = useAuth()

  if (!auth.isInitialized) {
    return null
  }

  // If user is already authenticated, redirect to home
  if (auth.isAuthenticated && auth.user) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

export default PublicRoute
