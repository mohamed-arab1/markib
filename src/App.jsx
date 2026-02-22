import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AnimatePresence } from 'framer-motion'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { SettingsProvider } from './contexts/SettingsContext'
import Layout from './components/Layout'
import Home from './pages/Home'
import Trips from './pages/Trips'
import Offers from './pages/Offers'
import Login from './pages/Login'
import Register from './pages/Register'
import TripDetail from './pages/TripDetail'
import Locations from './pages/Locations'
import Bookings from './pages/Bookings'
import Dashboard from './pages/Dashboard'
import Admin from './pages/Admin'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-[50vh] flex items-center justify-center">جاري التحميل...</div>
  if (!user) return <Navigate to="/login" replace />
  return children
}

function ProtectedAdmin({ children }) {
  const { user, loading, canAccessAdmin } = useAuth()
  if (loading) return <div className="min-h-[50vh] flex items-center justify-center">جاري التحميل...</div>
  if (!user || !canAccessAdmin) return <Navigate to="/" replace />
  return children
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <SettingsProvider>
            <BrowserRouter>
              <Layout>
                <AnimatePresence mode="wait">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/trips/:id" element={<TripDetail />} />
                    <Route path="/trips" element={<Trips />} />
                    <Route path="/offers" element={<Offers />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/locations" element={<Locations />} />
                    <Route path="/bookings" element={<Bookings />} />
                    <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                    <Route path="/admin" element={<ProtectedAdmin><Admin /></ProtectedAdmin>} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </AnimatePresence>
              </Layout>
            </BrowserRouter>
          </SettingsProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

export default App
