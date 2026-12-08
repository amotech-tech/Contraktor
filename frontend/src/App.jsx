
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Welcome from './pages/Welcome'
import AccessPage from './pages/AccessPage'
import RegisterPage from './pages/RegisterPage'
import VerifyEmail from './pages/VerifyEmail'
import LoginPage from './pages/LoginPage'
import ForgotPassword from './pages/ForgotPassword'
import ServicesPage from './pages/customer/ServicesPage'

import CustomerDashboard from './pages/customer/CustomerDashboard'
import ProviderDashboard from './pages/provider/ProviderDashboard'

import ProtectedRoute from './components/ProtectedRoute'
import MainLayout from './layouts/MainLayout'
import CreateRequest from './pages/customer/CreateRequest'
import MyRequests from './pages/customer/MyRequests'
import ManageRequests from './pages/provider/ManageRequests'
import ProviderProfile from './pages/provider/ProviderProfile'
import CustomerProfile from './pages/customer/CustomerProfile'

import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public pages */}
        <Route path="/" element={<Welcome />} />
        <Route path="/:role/register" element={<RegisterPage />} />
        <Route path="/:role/login" element={<LoginPage />} />
        <Route path="/admin/login" element={<AccessPage />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Customer pages using the master layout */}
        <Route
          element={
            <ProtectedRoute allowedRole="CUSTOMER">
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="/customer/dashboard"
            element={<CustomerDashboard />}
          />
          <Route
            path="/customer/profile"
            element={<CustomerProfile />}
          />
          <Route
            path="/customer/services"
            element={<ServicesPage />}
          />
          <Route
            path="/customer/request"
            element={<CreateRequest />}
          />
          <Route
            path="/customer/requests"
            element={<MyRequests />}
          />
        </Route>

        {/* Provider pages using the master layout */}
        <Route
          element={
            <ProtectedRoute allowedRole="PROVIDER">
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="/provider/dashboard"
            element={<ProviderDashboard />}
          />
          <Route
            path="/provider/requests"
            element={<ManageRequests />}
          />
          <Route
            path="/provider/profile"
            element={<ProviderProfile />}
          />
        </Route>

        {/* Unknown pages */}
        <Route path="*" element={<Welcome />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
