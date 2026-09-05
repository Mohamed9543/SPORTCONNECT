import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function ProtectedRoute({ children, adminOnly = false }: { children: ReactNode; adminOnly?: boolean }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex h-screen items-center justify-center text-slate-400">Loading...</div>;
  }

  if (!user) return <Navigate to="/login" replace />;

  if (adminOnly && user.role !== 'ADMIN' && user.role !== 'MODERATOR') {
    return <Navigate to="/app/discover" replace />;
  }

  return <>{children}</>;
}
