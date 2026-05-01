import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import { PageWrapper } from './components/layout/PageWrapper'
import { ErrorBoundary } from './components/layout/ErrorBoundary'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ParkingLots from './pages/ParkingLots'
import ParkingSpots from './pages/ParkingSpots'
import Sessions from './pages/Sessions'
import Citations from './pages/Citations'
import Permits from './pages/Permits'
import Payments from './pages/Payments'
import Drivers from './pages/Drivers'
import Vehicles from './pages/Vehicles'
import Reports from './pages/Reports'
import NotFound from './pages/NotFound'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.token)
  return token ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <PageWrapper />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="lots" element={<ParkingLots />} />
            <Route path="spots" element={<ParkingSpots />} />
            <Route path="sessions" element={<Sessions />} />
            <Route path="citations" element={<Citations />} />
            <Route path="permits" element={<Permits />} />
            <Route path="payments" element={<Payments />} />
            <Route path="drivers" element={<Drivers />} />
            <Route path="vehicles" element={<Vehicles />} />
            <Route path="reports" element={<Reports />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  )
}
