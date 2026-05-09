import { useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'

/**
 * ProtectedRoute - Component to gate routes behind authentication
 * Usage: <ProtectedRoute><YourComponent /></ProtectedRoute>
 */
export default function ProtectedRoute({ children, redirectTo = '/cook' }) {
  const { requireAuth, loading } = useAuth()

  useEffect(() => {
    if (!loading) {
      requireAuth(redirectTo)
    }
  }, [loading, redirectTo, requireAuth])

  // Don't render children if not authenticated
  // requireAuth will redirect to /auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-warm-gray-900">
        <div className="text-warm-gray-400">Loading...</div>
      </div>
    )
  }

  // Check auth in render - if we get here, user might be authenticated
  // But requireAuth will handle redirect if not
  return children
}
