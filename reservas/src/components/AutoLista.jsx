import React, { useEffect, useMemo, useState } from 'react';
import { getAutos } from '../api/autos.api';
import { API_BASE_URL } from '../api/client';

function resolveImageUrl(imagen) {
  if (!imagen) return null;
  if (imagen.startsWith('http://') || imagen.startsWith('https://')) {
    return imagen;
  }
  return `${API_BASE_URL}${imagen.startsWith('/') ? '' : '/'}${imagen}`;
}

function formatPrecio(precio) {
  const numeric = Number(precio);
  if (Number.isNaN(numeric)) return '$0';
  return `$${numeric.toLocaleString('es-CL')}`;
}

export function AutoLista() {
  const [autos, setAutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [marcaFiltro, setMarcaFiltro] = useState('');
  const [orden, setOrden] = useState('anho_desc');
  const [selectedAuto, setSelectedAuto] = useState(null);

  const fetchAutos = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getAutos();
      setAutos(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      const msg =
        err.response?.status === 401
          ? 'Tu sesión expiró. Vuelve a iniciar sesión.'
          : 'No se pudo cargar el catálogo de autos.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAutos();
  }, []);

  const marcas = useMemo(() => {
    const unique = Array.from(new Set(autos.map((a) => a.marca).filter(Boolean)));
    return unique.sort((a, b) => a.localeCompare(b));
  }, [autos]);

  const autosFiltrados = useMemo(() => {
    const q = query.trim().toLowerCase();

    const filtered = autos.filter((auto) => {
      if (marcaFiltro && auto.marca !== marcaFiltro) return false;
      if (!q) return true;
      return (
        auto.marca?.toLowerCase().includes(q) ||
        auto.modelo?.toLowerCase().includes(q) ||
        auto.color?.toLowerCase().includes(q) ||
        auto.patente?.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      switch (orden) {
        case 'precio_asc':
          return (a.precio_dia ?? 0) - (b.precio_dia ?? 0);
        case 'precio_desc':
          return (b.precio_dia ?? 0) - (a.precio_dia ?? 0);
        case 'modelo_asc':
          return (a.modelo || '').localeCompare(b.modelo || '');
        case 'anho_desc':
        default:
          return (b.anho ?? 0) - (a.anho ?? 0);
      }
    });
  }, [autos, query, marcaFiltro, orden]);

  const handleResetFilters = () => {
    setQuery('');
    setMarcaFiltro('');
    setOrden('anho_desc');
  };

  return (
    <section className="catalog-section">
      <div className="avis-hero">
        <div className="container">
          <h1>Catálogo de Vehículos</h1>
          <p>
            Explora nuestra flota disponible y encuentra el auto ideal para tu
            próximo viaje.
          </p>
        </div>
      </div>

      <div className="container">
        <div className="avis-search-box">
          <div className="filter-grid">
            <div className="filter-field">
              <label htmlFor="search-autos" className="form-label">
                Buscar
              </label>
              <input
                id="search-autos"
                type="text"
                className="form-control"
                placeholder="Marca, modelo, color o patente..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div className="filter-field">
              <label htmlFor="marca-filter" className="form-label">
                Marca
              </label>
              <select
                id="marca-filter"
                className="form-select"
                value={marcaFiltro}
                onChange={(e) => setMarcaFiltro(e.target.value)}
              >
                <option value="">Todas las marcas</option>
                {marcas.map((marca) => (
                  <option key={marca} value={marca}>
                    {marca}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-field">
              <label htmlFor="orden-filter" className="form-label">
                Ordenar por
              </label>
              <select
                id="orden-filter"
                className="form-select"
                value={orden}
                onChange={(e) => setOrden(e.target.value)}
              >
                <option value="anho_desc">Año (más recientes)</option>
                <option value="precio_asc">Precio (menor a mayor)</option>
                <option value="precio_desc">Precio (mayor a menor)</option>
                <option value="modelo_asc">Modelo (A - Z)</option>
              </select>
            </div>

            <div className="filter-actions">
              <button
                type="button"
                className="btn-avis-outline"
                onClick={handleResetFilters}
              >
                Limpiar
              </button>
            </div>
          </div>
        </div>

        <div className="catalog-meta">
          <span>
            Mostrando <strong>{autosFiltrados.length}</strong> de{' '}
            <strong>{autos.length}</strong> vehículos
          </span>
        </div>

        {loading && (
          <div className="state-box">
            <p>Cargando catálogo de vehículos...</p>
          </div>
        )}

        {!loading && error && (
          <div className="state-box state-error">
            <p>{error}</p>
            <button type="button" className="btn-avis" onClick={fetchAutos}>
              Reintentar
            </button>
          </div>
        )}

        {!loading && !error && autosFiltrados.length === 0 && (
          <div className="state-box">
            <p>No se encontraron vehículos con los filtros actuales.</p>
            {(query || marcaFiltro) && (
              <button
                type="button"
                className="btn-avis-outline"
                onClick={handleResetFilters}
              >
                Ver todos los autos
              </button>
            )}
          </div>
        )}

        {!loading && !error && autosFiltrados.length > 0 && (
          <div className="cars-grid">
            {autosFiltrados.map((auto) => {
              const imgUrl = resolveImageUrl(auto.imagen);
              return (
                <article key={auto.id} className="avis-car-card">
                  <div className="car-image-wrapper">
                    <span className="car-badge-year">{auto.anho}</span>
                    {auto.color && (
                      <span className="car-badge-category">{auto.color}</span>
                    )}
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={`${auto.marca} ${auto.modelo}`}
                        loading="lazy"
                      />
                    ) : (
                      <div className="car-no-image">Sin imagen</div>
                    )}
                  </div>

                  <div className="car-body">
                    <h3 className="car-title">
                      {auto.marca} {auto.modelo}
                    </h3>
                    <p className="car-subtitle">Patente: {auto.patente}</p>

                    <div className="car-features">
                      <span>Año: {auto.anho}</span>
                      <span>Color: {auto.color}</span>
                    </div>

                    <div className="car-price-row">
                      <div>
                        <span className="price-amount">
                          {formatPrecio(auto.precio_dia)}
                        </span>
                        <span className="price-period"> CLP / día</span>
                      </div>

                      <button
                        type="button"
                        className="btn-avis btn-sm"
                        onClick={() => setSelectedAuto(auto)}
                      >
                        Ver detalle
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {selectedAuto && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedAuto(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {selectedAuto.marca} {selectedAuto.modelo} ({selectedAuto.anho})
              </h3>
              <button
                type="button"
                className="modal-close"
                aria-label="Cerrar"
                onClick={() => setSelectedAuto(null)}
              >
                ×
              </button>
            </div>

            <div className="modal-body">
              {resolveImageUrl(selectedAuto.imagen) && (
                <div className="modal-image-wrap">
                  <img
                    src={resolveImageUrl(selectedAuto.imagen)}
                    alt={`${selectedAuto.marca} ${selectedAuto.modelo}`}
                  />
                </div>
              )}
              <ul className="detail-list">
                <li>
                  <strong>Marca:</strong> {selectedAuto.marca}
                </li>
                <li>
                  <strong>Modelo:</strong> {selectedAuto.modelo}
                </li>
                <li>
                  <strong>Año:</strong> {selectedAuto.anho}
                </li>
                <li>
                  <strong>Color:</strong> {selectedAuto.color}
                </li>
                <li>
                  <strong>Patente:</strong> {selectedAuto.patente}
                </li>
                <li>
                  <strong>Precio por día:</strong>{' '}
                  {formatPrecio(selectedAuto.precio_dia)} CLP
                </li>
              </ul>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn-avis-outline"
                onClick={() => setSelectedAuto(null)}
              >
                Cerrar
              </button>
              <a
                href={`${API_BASE_URL}/reservas/reservas/nueva/${selectedAuto.slug}/`}
                target="_blank"
                rel="noreferrer"
                className="btn-avis"
              >
                Ir a reservar
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
