import { Navigate } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"
import { AuthLoadingScreen } from "@/components/auth/AuthLoadingScreen"

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) return <AuthLoadingScreen />
  if (!user) return <Navigate to="/login" replace />

  return <>{children}</>
}
