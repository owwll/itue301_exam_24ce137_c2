import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

const ROLE_HOME = {
  customer: '/my-parcels',
  agent: '/agent',
  admin: '/admin'
};

function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    const fallback = ROLE_HOME[role] || '/my-parcels';
    return <Navigate to={fallback} replace />;
  }

  return children;
}

export default ProtectedRoute;
