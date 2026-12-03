import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useLocalePath } from "@/hooks/use-locale-path";
import { PageLoader } from "@/components/feedback/page-loader";
import { useAuth } from "./auth-context";

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();
  const localize = useLocalePath();

  if (loading) return <PageLoader />;
  if (!user)
    return (
      <Navigate to={localize(`/login?next=${encodeURIComponent(location.pathname)}`)} replace />
    );
  if (!isAdmin) return <Navigate to={localize("/")} replace />;
  return <>{children}</>;
}
