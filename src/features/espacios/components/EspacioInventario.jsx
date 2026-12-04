import { useEffect, useState } from 'react'
import { listarInventario } from '../services/inventarioApi'
import { CategoriaBadge } from './categoriaElementoVisual'
import ModalUnidades from './ModalUnidades'

function IconoOjo() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

export default function EspacioInventario({ espacioId, token, onLogout }) {
  const [items, setItems] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [filtro, setFiltro] = useState('')
  const [recarga, setRecarga] = useState(0)
  const [modal, setModal] = useState(null)

  useEffect(() => {
    let cancelled = false
    setStatus('loading')
    setError('')
    setFiltro('')
    listarInventario(espacioId, token)
      .then((data) => {
        if (cancelled) return
        setItems(data ?? [])
        setStatus('ready')
      })
      .catch((err) => {
        if (cancelled) return
        if (err.status === 401) {
          onLogout?.()
          return
        }
        setError('No se pudo cargar el inventario.')
        setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [espacioId, token, onLogout, recarga])

  function abrirUnidades(item, crear = false) {
    setModal({
      tipo: 'unidades',
      elementoId: item?.elementoId ?? null,
      elementoNombre: item?.nombre ?? '',
      crear,
    })
  }

  const visibles = items.filter((item) =>
    item.nombre.toLowerCase().includes(filtro.trim().toLowerCase()),
  )

  return (
    <section className="inventario">
      <div className="inventario__header">
        <h4>Inventario del espacio</h4>
        <div className="inventario__header-acciones">
          <button
            type="button"
            className="inventario__icono-boton"
            onClick={() => abrirUnidades(null)}
            aria-label="Ver todas las unidades"
            title="Ver todas las unidades"
          >
            <IconoOjo />
          </button>
        </div>
      </div>

      {status === 'loading' && <p className="espacios-state">Cargando inventario…</p>}
      {status === 'error' && (
        <div className="espacios-state espacios-state--error">
          <p>{error}</p>
          <button type="button" className="espacios-retry" onClick={() => setRecarga((valor) => valor + 1)}>
            Reintentar
          </button>
        </div>
      )}

      {status === 'ready' && (
        <>
          {items.length === 0 ? (
            <p className="inventario__vacio">
              Este espacio no tiene unidades registradas. Crea una con “+ Unidad”. Para cargas masivas usa la pestaña Importar unidades del Catálogo.
            </p>
          ) : (
            <>
              <input
                type="search"
                className="inventario__filtro"
                placeholder="Buscar por elemento o categoría…"
                value={filtro}
                onChange={(event) => setFiltro(event.target.value)}
                aria-label="Filtrar inventario"
              />

              {visibles.length === 0 ? (
                <p className="inventario__vacio">Ningún elemento coincide con la búsqueda.</p>
              ) : (
                <table className="inventario__tabla">
                  <thead>
                    <tr>
                      <th>Elemento</th>
                      <th>Categoría</th>
                      <th>Cantidad</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibles.map((item) => (
                      <tr
                        key={item.elementoId}
                        className={item.activo === false ? 'inventario-row--inactivo' : ''}
                      >
                        <td>
                          {item.nombre}
                          {item.activo === false && <span className="inventario-badge-inactivo">Inactivo</span>}
                        </td>
                        <td>
                          <CategoriaBadge
                            nombre={item.categoriaNombre}
                            color={item.categoriaColor}
                            icono={item.categoriaIcono}
                          />
                        </td>
                        <td>{item.cantidad}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>
          )}
        </>
      )}

      {modal?.tipo === 'unidades' && (
        <ModalUnidades
          espacioId={espacioId}
          token={token}
          onLogout={onLogout}
          filtroInicial={{ elementoId: modal.elementoId, elementoNombre: modal.elementoNombre }}
          abrirFormulario={modal.crear}
          onClose={() => setModal(null)}
          onChanged={() => setRecarga((valor) => valor + 1)}
        />
      )}
    </section>
  )
}
