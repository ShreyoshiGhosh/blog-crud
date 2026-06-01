import { Navigate, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../lib/api";

export default function ProtectedRoute() {
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function checkAuth() {
      try {
        await api.get("/auth/me");
        if (mounted) setAllowed(true);
      } catch {
        if (mounted) setAllowed(false);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    checkAuth();

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center text-slate-600">
        Checking session...
      </div>
    );
  }

  return allowed ? <Outlet /> : <Navigate to="/login" replace />;
}