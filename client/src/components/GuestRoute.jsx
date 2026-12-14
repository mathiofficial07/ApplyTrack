import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import LoadingState from './LoadingState'

export default function GuestRoute() {
  const { user, loading } = useAuth()
  if (loading) return <LoadingState label="Checking your session..." />
  return user ? <Navigate to="/dashboard" replace /> : <Outlet />
}
