                                                                                                                                import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/authStore'

// Pages
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import OTPVerification from './pages/auth/OTPVerification'
import Dashboard from './pages/dashboard/Dashboard'
import GameList from './pages/games/GameList'
import GameDetail from './pages/games/GameDetail'
import Wallet from './pages/wallet/Wallet'
import MyTickets from './pages/tickets/MyTickets'
import DrawResults from './pages/draws/DrawResults'

// Layout
import Layout from './components/layout/Layout'

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-otp" element={<OTPVerification />} />

          {/* Protected Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="games" element={<GameList />} />
            <Route path="games/:gameId" element={<GameDetail />} />
            <Route path="wallet" element={<Wallet />} />
            <Route path="tickets" element={<MyTickets />} />
            <Route path="draws" element={<DrawResults />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<Navigate to="/login" replace />} />

        </Routes>
        <Toaster position="top-right" />
      </div>
    </Router>
  )
}

export default App

