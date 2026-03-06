import { useAuthStore } from '../stores/authStore'

export function useAuth() {
  const { user, isAuthenticated, setAuth, logout, updateUser } = useAuthStore()
  return { user, isAuthenticated, setAuth, logout, updateUser }
}
