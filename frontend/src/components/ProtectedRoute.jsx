import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../AppContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useApp();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: '#0B0D17',
        color: '#D4AF37'
      }}>
        <p style={{
          fontSize: '1.2rem',
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          fontWeight: '300'
        }}>Loading Veldet...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
