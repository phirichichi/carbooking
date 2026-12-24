// frontend/src/shared/components/ProtectedRoute.tsx
import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../contexts/useAuth";
import LoadingScreen from "./LoadingScreen";

interface ProtectedRouteProps {
  allowedRole?: "ADMIN" | "EMPLOYEE";
}

export default function ProtectedRoute({
  allowedRole,
}: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  // Wait until the authentication check finishes.
  if (loading) {
    return <LoadingScreen />;
  }

  // Redirect unauthenticated users.
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Prevent users from accessing another role's routes.
  if (allowedRole && user.role !== allowedRole) {
    return (
      <Navigate
        to={user.role === "ADMIN" ? "/admin" : "/employee"}
        replace
      />
    );
  }

  return <Outlet />;
}
