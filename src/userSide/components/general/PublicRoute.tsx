import type { FC, ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import { Loader2 } from 'lucide-react'

interface PublicRouteProps {
  children: ReactNode
}

const PublicRoute: FC<PublicRouteProps> = ({ children }) => {
  const auth = useAuth()

  if (!auth.isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#020814]">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
      </div>
    )
  }

  // If user is already authenticated, redirect to home
  if (auth.isAuthenticated && auth.user) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

export default PublicRoute
