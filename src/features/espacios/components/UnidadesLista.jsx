import { useEffect, useState } from 'react'
import { listarTodasUnidades } from '../services/inventarioApi'
import { CategoriaBadge } from './categoriaElementoVisual'

const POR_PAGINA = 10

export default function UnidadesLista({ token, onLogout, recarga = 0 }) {
  const [unidades, setUnidades] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [filtro, setFiltro] = useState('')
  const [pagina, setPagina] = useState(0)

  useEffect(() => {
    let cancelled = false
    setStatus('loading')
    setError('')
    listarTodasUnidades(token)
      .then((data) => {
        if (cancelled) return
        setUnidades(data ?? [])
        setStatus('ready')
      })
      .catch((err) => {
        if (cancelled) return
        if (err.status === 401) {
          onLogout?.()
          return
        }
        setError('No se pudieron cargar las unidades.')
        setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [token, onLogout, recarga])

  useEffect(() => {
    setPagina(0)
  }, [filtro])

  const texto = filtro.trim().toLowerCase()
  const visibles = unidades.filter((u) => {
    if (!texto) return true
    const estadoTexto = u.activo === false ? 'inactiva' : 'activa'
    return [u.codigo, u.elementoNombre, u.categoriaNombre, u.espacioCodigo, u.espacioNombre, estadoTexto]
      .some((v) => String(v ?? '').toLowerCase().includes(texto))
  })
  const totalPaginas = Math.max(1, Math.ceil(visibles.length / POR_PAGINA))
  const paginaActual = Math.min(pagina, totalPaginas - 1)
  const pageItems = visibles.slice(paginaActual * POR_PAGINA, paginaActual * POR_PAGINA + POR_PAGINA)

  return (
    <div className="catalogo-panel">
      <div className="catalogo-panel__head">
        <p className="catalogo-admin__hint">Todas las unidades físicas registradas en los espacios.</p>
      </div>

      {error && <p className="espacios-inline-error" role="alert">{error}</p>}
      {status === 'loading' && <p className="espacios-state">Cargando unidades…</p>}

      {status === 'ready' && (
        <>
          {unidades.length > 0 && (
            <input
              type="search"
              className="inventario__filtro"
              placeholder="Buscar por código, elemento, categoría, espacio o estado…"
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
              aria-label="Filtrar unidades"
            />
          )}
          <table className="inventario__tabla">
            <thead>
              <tr>
                <th>Código</th>
                <th>Elemento</th>
                <th>Categoría</th>
                <th>Espacio</th>
                <th>Estado</th>
                <th>Motivo de baja</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((u) => (
                <tr key={u.unidadId} className={u.activo === false ? 'inventario-row--inactivo' : ''}>
                  <td className="inventario__codigo">{u.codigo}</td>
                  <td>{u.elementoNombre}</td>
                  <td>
                    <CategoriaBadge
                      nombre={u.categoriaNombre}
                      color={u.categoriaColor}
                      icono={u.categoriaIcono}
                    />
                  </td>
                  <td>{u.espacioCodigo}{u.espacioNombre ? ` · ${u.espacioNombre}` : ''}</td>
                  <td>
                    <span className={`unidad-estado unidad-estado--${u.activo === false ? 'inactiva' : 'activa'}`}>
                      {u.activo === false ? 'Inactiva' : 'Activa'}
                    </span>
                  </td>
                  <td>{u.activo === false ? (u.notas || '—') : '—'}</td>
                </tr>
              ))}
              {unidades.length === 0 && (
                <tr><td colSpan={6} className="inventario__vacio">
                  Aún no hay unidades. Impórtalas con el Excel de arriba o créalas desde el inventario de un espacio.
                </td></tr>
              )}
              {unidades.length > 0 && visibles.length === 0 && (
                <tr><td colSpan={6} className="inventario__vacio">Ninguna unidad coincide.</td></tr>
              )}
            </tbody>
          </table>

          {totalPaginas > 1 && (
            <div className="catalogo-paginacion">
              <span>Página {paginaActual + 1} de {totalPaginas}</span>
              <div className="catalogo-paginacion__btns">
                <button type="button" className="espacios-action" disabled={paginaActual === 0} onClick={() => setPagina(paginaActual - 1)}>Anterior</button>
                <button type="button" className="espacios-action" disabled={paginaActual >= totalPaginas - 1} onClick={() => setPagina(paginaActual + 1)}>Siguiente</button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
