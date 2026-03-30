import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './useAuth';

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { authState } = useAuth();

  if (authState === 'loading') return null;
  if (authState !== 'authenticated') return <Navigate to="/login" replace />;

  return <>{children}</>;
}
