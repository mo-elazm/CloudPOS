import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { AuthProvider } from './context/AuthContext'
import { AppShell } from './components/AppShell'
import { ToastViewport } from './components/ui/ToastViewport'
import POSPage from './pages/POS'
import StorePage from './pages/Store'
import OrdersPage from './pages/Orders'
import InventoryPage from './pages/Inventory'
import AnalyticsPage from './pages/Analytics'
import LoginPage from './pages/Login'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

export default function App() {
  return (
    <AppProvider>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/store" element={<StorePage />} />
            <Route element={<AppShell />}>
              <Route path="/" element={<POSPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/inventory" element={<InventoryPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <ToastViewport />
        </BrowserRouter>
      </AuthProvider>
    </AppProvider>
  )
}
