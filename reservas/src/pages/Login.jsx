import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export function Login() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const from = location.state?.from?.pathname || '/verAutos';

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await login(values.username.trim(), values.password);
      toast.success('Sesión iniciada correctamente');
      navigate(from, { replace: true });
    } catch (err) {
      const detail =
        err.response?.data?.detail ||
        'Usuario o contraseña incorrectos, o el servidor no responde.';
      setServerError(detail);
      toast.error('No se pudo iniciar sesión');
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-card-header">
          <span className="brand-pill">MOON-GO RENT A CAR</span>
          <h2 className="auth-title">Iniciar Sesión</h2>
          <p className="auth-subtitle">
            Ingresa con tu cuenta para ver el catálogo de vehículos
          </p>
        </div>

        <div className="auth-card-body">
          {serverError && (
            <div className="alert-error" role="alert">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="form-group">
              <label htmlFor="username" className="form-label">
                Usuario
              </label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                placeholder="Tu nombre de usuario"
                className={`form-control ${errors.username ? 'is-invalid' : ''}`}
                {...register('username', {
                  required: 'Ingresa tu nombre de usuario',
                })}
              />
              {errors.username && (
                <span className="field-error">{errors.username.message}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                {...register('password', {
                  required: 'Ingresa tu contraseña',
                })}
              />
              {errors.password && (
                <span className="field-error">{errors.password.message}</span>
              )}
            </div>

            <button
              type="submit"
              className="btn-avis btn-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Ingresando...' : 'Ingresar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
