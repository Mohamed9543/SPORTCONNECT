import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import type { User } from '../types';

interface Props {
  children: ReactNode;
  adminOnly?: boolean;
  roles?: User['role'][];
}

export function ProtectedRoute({ children, adminOnly = false, roles }: Props) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex h-screen items-center justify-center text-[var(--color-text-secondary)]">Loading...</div>;
  }

  if (!user) return <Navigate to="/login" replace />;

  if (adminOnly && user.role !== 'ADMIN' && user.role !== 'MODERATOR') {
    return <Navigate to="/app/discover" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/app/discover" replace />;
  }

  return <>{children}</>;
}
