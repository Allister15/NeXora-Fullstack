import { Routes, Route } from "react-router-dom"

import Dashboard from "./pages/Dashboard"
import Inventory from "./pages/Inventory"
import Transactions from "./pages/Transactions"
import Expenses from "./pages/Expenses"
import Notifications from "./pages/Notifications"
import Leaderboard from "./pages/Leaderboard"
import Profile from "./pages/Profile"
import Admin from "./pages/Admin"
import Campers from "./pages/Campers"
import TaxSettings from "./pages/TaxSettings"

import Login from "./pages/Login"
import Register from "./pages/Register"
import VerifyOtp from "./pages/VerifyOtp"
import ForgotPassword from "./pages/ForgotPassword"
import ResetPassword from "./pages/ResetPassword"

import Home from "./pages/Home"

import ProtectedRoute from "./routes/ProtectedRoute"
import AdminRoute from "./routes/AdminRoute"
import CoreHoopsRoute from "./routes/CoreHoopsRoute"

export default function App() {

  return (

    <Routes>

      {/* PUBLIC ROUTES */}

      <Route
        path="/"
        element={<Home />}
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      <Route
        path="/verify-otp"
        element={<VerifyOtp />}
      />

      <Route
        path="/forgot-password"
        element={<ForgotPassword />}
      />

      <Route
        path="/reset-password"
        element={<ResetPassword />}
      />

      {/* PROTECTED ROUTES */}

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/inventory"
        element={
          <ProtectedRoute>
            <Inventory />
          </ProtectedRoute>
        }
      />

      <Route
        path="/transactions"
        element={
          <ProtectedRoute>
            <Transactions />
          </ProtectedRoute>
        }
      />

      <Route
        path="/expenses"
        element={
          <ProtectedRoute>
            <Expenses />
          </ProtectedRoute>
        }
      />

      <Route
        path="/leaderboard"
        element={
          <ProtectedRoute>
            <Leaderboard />
          </ProtectedRoute>
        }
      />

      <Route
         path="/notifications"
         element={
         <ProtectedRoute>
           <Notifications />
         </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/tax-settings"
        element={
          <ProtectedRoute>
            <TaxSettings />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <Admin />
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      {/* Tenant-gated: only renders for the "Core Hoops" business; CoreHoopsRoute
          bounces other tenants to /dashboard. Backend also enforces the gate. */}
      <Route
        path="/campers"
        element={
          <ProtectedRoute>
            <CoreHoopsRoute>
              <Campers />
            </CoreHoopsRoute>
          </ProtectedRoute>
        }
      />

    </Routes>

  )
}