import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "@/modules/auth/auth-context";
import type { Role } from "@/modules/auth/types";
import { ForbiddenPage } from "./ForbiddenPage";

interface ProtectedRouteProps {
  allowedRoles?: Role[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { session, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div className="p-8 text-sm text-slate-500">A carregar…</div>;
  }
  if (!session) {
    return <Navigate to="/login" replace />;
  }
  if (session.mustChangePassword && location.pathname !== "/change-password") {
    return <Navigate to="/change-password" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(session.role)) {
    return <ForbiddenPage />;
  }
  return <Outlet />;
}