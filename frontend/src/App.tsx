// frontend/src/App.tsx
import { lazy, Suspense } from "react";

import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import {
  AuthProvider,
} from "./shared/contexts/AuthContext";

import { useAuth } from "./shared/contexts/useAuth";

import DashboardLayout from "./shared/layouts/DashboardLayout";

import ProtectedRoute from "./shared/components/ProtectedRoute";
import LoadingScreen from "./shared/components/LoadingScreen";

// Authentication pages.
const LoginPage = lazy(
  () => import("./features/auth/pages/LoginPage"),
);

// Administrator pages.
const AdminDashboard = lazy(
  () => import("./features/admin/pages/AdminDashboard"),
);

const EmployeeManagementPage = lazy(
  () => import("./features/admin/pages/EmployeeManagementPage"),
);

const VehicleManagementPage = lazy(
  () => import("./features/admin/pages/VehicleManagementPage"),
);

const BookingRequestsPage = lazy(
  () => import("./features/admin/pages/BookingRequestsPage"),
);

const BookingHistoryPage = lazy(
  () => import("./features/admin/pages/BookingHistoryPage"),
);

// Employee pages.
const EmployeeDashboard = lazy(
  () => import("./features/employee/pages/EmployeeDashboard"),
);

const RequestVehiclePage = lazy(
  () => import("./features/employee/pages/RequestVehiclePage"),
);

const MyBookingsPage = lazy(
  () => import("./features/employee/pages/MyBookingsPage"),
);

const MyProfilePage = lazy(
  () => import("./features/employee/pages/MyProfilePage"),
);

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  const defaultRoute = user
    ? user.role === "ADMIN"
      ? "/admin"
      : "/employee"
    : "/login";

  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        {/* Authentication */}
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to={defaultRoute} replace />
            ) : (
              <LoginPage />
            )
          }
        />

        {/* Administrator routes */}
        <Route element={<ProtectedRoute allowedRole="ADMIN" />}>
          <Route
            path="/admin"
            element={<DashboardLayout role="ADMIN" />}
          >
            <Route
              index
              element={<AdminDashboard />}
            />

            <Route
              path="employees"
              element={<EmployeeManagementPage />}
            />

            <Route
              path="vehicles"
              element={<VehicleManagementPage />}
            />

            <Route
              path="requests"
              element={<BookingRequestsPage />}
            />

            <Route
              path="history"
              element={<BookingHistoryPage />}
            />
          </Route>
        </Route>

        {/* Employee routes */}
        <Route element={<ProtectedRoute allowedRole="EMPLOYEE" />}>
          <Route
            path="/employee"
            element={<DashboardLayout role="EMPLOYEE" />}
          >
            <Route
              index
              element={<EmployeeDashboard />}
            />

            <Route
              path="request"
              element={<RequestVehiclePage />}
            />

            <Route
              path="bookings"
              element={<MyBookingsPage />}
            />

            <Route
              path="profile"
              element={<MyProfilePage />}
            />
          </Route>
        </Route>

        {/* Unknown routes */}
        <Route
          path="*"
          element={<Navigate to={defaultRoute} replace />}
        />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
