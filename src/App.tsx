import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import MainLayout from './components/Layout/MainLayout'
import Login from './pages/Login/Login'
import Dashboard from './pages/Dashboard/Dashboard'
import Chat from './pages/Chat/Chat'
import Mail from './pages/Mail/Mail'
import Workflow from './pages/Workflow/Workflow'
import Booking from './pages/Booking/Booking'
import Admin from './pages/Admin/Admin'
import Directory from './pages/Directory/Directory' // Added import
import './App.css'

// 認証が必要なルートのガード
function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

// ログイン済みの場合はダッシュボードへリダイレクト
function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <>{children}</>
}

function AppRoutes() {
  return (
    <Routes>
      {/* ログインページ */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      {/* 認証が必要なページ */}
      <Route
        path="/"
        element={
          <PrivateRoute>
            <MainLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="chat" element={<Chat />} />
        <Route path="mail" element={<Mail />} />
        <Route path="workflow" element={<Workflow />} />
        <Route path="booking" element={<Booking />} />
        <Route path="admin" element={<Admin />} />
        <Route path="directory" element={<Directory />} /> {/* Added route */}
      </Route>

      {/* 404: ログインページへリダイレクト */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
