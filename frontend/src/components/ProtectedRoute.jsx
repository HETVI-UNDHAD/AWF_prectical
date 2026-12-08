import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Protects routes by checking token presence and optional role requirement
export default function ProtectedRoute({ children, allowedRole }) {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (allowedRole && role !== allowedRole) {
    return <Navigate to="/my-parcels" replace />;
  }

  return children;
}
