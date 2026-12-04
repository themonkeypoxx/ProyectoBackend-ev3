import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { isAuthenticated, username, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Sesión cerrada');
    navigate('/login', { replace: true });
  };

  return (
    <header className="avis-navbar">
      <div className="container navbar-inner">
        <Link to="/verAutos" className="navbar-brand">
          <span>MOON-GO</span>
          <span className="brand-tag">Rent a Car</span>
        </Link>

        <nav className="navbar-actions">
          {isAuthenticated ? (
            <>
              <span className="avis-user-badge">
                Usuario: <strong>{username || 'Autenticado'}</strong>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-avis-outline btn-sm"
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <Link to="/login" className="btn-avis btn-sm">
              Iniciar sesión
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
