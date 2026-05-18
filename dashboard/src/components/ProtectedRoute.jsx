import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading-spinner" />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'ADMIN') {
    return (
      <div className="page-container">
        <div className="empty-state">
          <h3>Accès refusé</h3>
          <p>Vous n'avez pas les droits administrateur.</p>
        </div>
      </div>
    );
  }

  return children;
}
