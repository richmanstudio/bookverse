import React, { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './stores/authStore'
import { authApi } from './api/auth'
import { AppLayout } from './components/layout/AppLayout'
import { ToastContainer } from './components/common/Toast'

import { Landing } from './pages/Landing'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { Feed } from './pages/Feed'
import { MyShelf } from './pages/MyShelf'
import { BookPage } from './pages/BookPage'
import { Search } from './pages/Search'
import { Lists } from './pages/Lists'
import { ListDetail } from './pages/ListDetail'
import { Stats } from './pages/Stats'
import { Profile } from './pages/Profile'
import { Notifications } from './pages/Notifications'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <>{children}</>
}

function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  if (isAuthenticated) return <Navigate to="/feed" replace />
  return <>{children}</>
}

export default function App() {
  const { isAuthenticated, hydrateFromStorage, updateUser } = useAuthStore()
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    hydrateFromStorage()
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated && isAuthenticated) {
      authApi.me()
        .then((user) => updateUser(user))
        .catch(() => {})
    }
  }, [hydrated, isAuthenticated])

  if (!hydrated) return null

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<PublicOnlyRoute><Landing /></PublicOnlyRoute>} />
        <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
        <Route path="/register" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />

        {/* Protected routes */}
        <Route path="/feed" element={<ProtectedRoute><AppLayout><Feed /></AppLayout></ProtectedRoute>} />
        <Route path="/shelves" element={<ProtectedRoute><AppLayout><MyShelf /></AppLayout></ProtectedRoute>} />
        <Route path="/book/:id" element={<ProtectedRoute><AppLayout><BookPage /></AppLayout></ProtectedRoute>} />
        <Route path="/search" element={<ProtectedRoute><AppLayout><Search /></AppLayout></ProtectedRoute>} />
        <Route path="/lists" element={<ProtectedRoute><AppLayout><Lists /></AppLayout></ProtectedRoute>} />
        <Route path="/lists/:id" element={<ProtectedRoute><AppLayout><ListDetail /></AppLayout></ProtectedRoute>} />
        <Route path="/stats" element={<ProtectedRoute><AppLayout><Stats /></AppLayout></ProtectedRoute>} />
        <Route path="/profile/:username" element={<ProtectedRoute><AppLayout><Profile /></AppLayout></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><AppLayout><Notifications /></AppLayout></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to={isAuthenticated ? "/feed" : "/"} replace />} />
      </Routes>
      <ToastContainer />
    </BrowserRouter>
  )
}
