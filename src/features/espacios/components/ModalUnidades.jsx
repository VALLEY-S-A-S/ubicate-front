import { useEffect, useRef, useState } from 'react'
import {
  buscarCatalogo,
  cambiarEstadoUnidad,
  crearUnidad,
  editarUnidad,
  listarUnidades,
} from '../services/inventarioApi'
import { CategoriaBadge } from './categoriaElementoVisual'

function IconoCerrar() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

export default function ModalUnidades({
  espacioId,
  token,
  onLogout,
  filtroInicial,
  abrirFormulario = false,
  onClose,
  onChanged,
}) {
  const [unidades, setUnidades] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const [feedback, setFeedback] = useState('')
  const [recarga, setRecarga] = useState(0)
  const [filtro, setFiltro] = useState('')
  const [elementoFiltro, setElementoFiltro] = useState(filtroInicial?.elementoId ?? null)

  const [formAbierto, setFormAbierto] = useState(abrirFormulario)
  const [editando, setEditando] = useState(null)
  const [codigo, setCodigo] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [resultados, setResultados] = useState([])
  const [seleccionado, setSeleccionado] = useState(null)
  const [dropdown, setDropdown] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [formError, setFormError] = useState('')
  const [accionId, setAccionId] = useState(null)
  const [baja, setBaja] = useState(null)
  const [motivoBaja, setMotivoBaja] = useState('')

  const cerrarRef = useRef(null)
  const codigoRef = useRef(null)
  const buscadorRef = useRef(null)
  const feedbackTimer = useRef(null)

  useEffect(() => {
    const anterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    cerrarRef.current?.focus()
    function alPresionar(event) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', alPresionar)
    return () => {
      document.removeEventListener('keydown', alPresionar)
      document.body.style.overflow = anterior
    }
  }, [onClose])

  useEffect(() => {
    let cancelled = false
    setStatus('loading')
    setError('')
    listarUnidades(espacioId, token)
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
        setError(err.message || 'No se pudieron cargar las unidades.')
        setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [espacioId, token, onLogout, recarga])

  useEffect(() => {
    if (!formAbierto) return undefined
    if (seleccionado && seleccionado.nombre === busqueda) return undefined
    let cancelled = false
    const timer = setTimeout(() => {
      buscarCatalogo(busqueda, token)
        .then((data) => {
          if (!cancelled) setResultados(data ?? [])
        })
        .catch((err) => {
          if (cancelled) return
          if (err.status === 401) onLogout?.()
          else setResultados([])
        })
    }, 250)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [busqueda, token, seleccionado, formAbierto, onLogout])

  useEffect(() => {
    function onDown(event) {
      if (buscadorRef.current && !buscadorRef.current.contains(event.target)) setDropdown(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  useEffect(() => () => {
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current)
  }, [])

  function notificar(mensaje) {
    setFeedback(mensaje)
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current)
    feedbackTimer.current = setTimeout(() => setFeedback(''), 2800)
  }

  function abrirCrear() {
    const tipo = elementoFiltro == null
      ? null
      : unidades.find((u) => u.elementoId === elementoFiltro)
    setEditando(null)
    setCodigo('')
    setBusqueda(tipo?.elementoNombre ?? '')
    setSeleccionado(tipo ? { id: tipo.elementoId, nombre: tipo.elementoNombre } : null)
    setResultados([])
    setDropdown(false)
    setFormError('')
    setErrorAccion('')
    setBaja(null)
    setFormAbierto(true)
    setTimeout(() => codigoRef.current?.focus(), 0)
  }

  function abrirEditar(unidad) {
    setEditando(unidad)
    setCodigo(unidad.codigo)
    setBusqueda(unidad.elementoNombre)
    setSeleccionado({ id: unidad.elementoId, nombre: unidad.elementoNombre })
    setResultados([])
    setDropdown(false)
    setFormError('')
    setErrorAccion('')
    setBaja(null)
    setFormAbierto(true)
    setTimeout(() => codigoRef.current?.focus(), 0)
  }

  function cerrarFormulario() {
    setFormAbierto(false)
    setEditando(null)
    setCodigo('')
    setBusqueda('')
    setSeleccionado(null)
    setResultados([])
    setDropdown(false)
    setFormError('')
  }

  function elegirElemento(elemento) {
    setSeleccionado({ id: elemento.id, nombre: elemento.nombre })
    setBusqueda(elemento.nombre)
    setDropdown(false)
  }

  async function guardar(event) {
    event.preventDefault()
    const codigoLimpio = codigo.trim()
    if (!codigoLimpio) {
      setFormError('El código es obligatorio.')
      return
    }
    if (!seleccionado) {
      setFormError('Selecciona el tipo de elemento.')
      return
    }
    setGuardando(true)
    setFormError('')
    setErrorAccion('')
    try {
      if (editando) {
        const actualizada = await editarUnidad(
          editando.unidadId,
          { codigo: codigoLimpio, elementoId: seleccionado.id, espacioId },
          token,
        )
        notificar(`Unidad ${actualizada?.codigo ?? codigoLimpio} actualizada`)
      } else {
        const creada = await crearUnidad(
          espacioId,
          { codigo: codigoLimpio, elementoId: seleccionado.id },
          token,
        )
        notificar(`Unidad ${creada?.codigo ?? codigoLimpio} creada`)
      }
      cerrarFormulario()
      setRecarga((valor) => valor + 1)
      onChanged?.()
    } catch (err) {
      if (err.status === 401) {
        onLogout?.()
        return
      }
      setFormError(err.message || 'No se pudo guardar la unidad.')
    } finally {
      setGuardando(false)
    }
  }

  function abrirBaja(unidad) {
    setBaja(unidad)
    setMotivoBaja('')
    setErrorAccion('')
  }

  function cancelarBaja() {
    setBaja(null)
    setMotivoBaja('')
  }

  async function confirmarBaja(event) {
    event.preventDefault()
    const motivo = motivoBaja.trim()
    if (!motivo) {
      setErrorAccion('Indica el motivo de la baja.')
      return
    }
    setAccionId(baja.unidadId)
    setErrorAccion('')
    try {
      await cambiarEstadoUnidad(baja.unidadId, { activo: false, nota: motivo }, token)
      notificar(`Unidad ${baja.codigo} dada de baja`)
      if (editando?.unidadId === baja.unidadId) cerrarFormulario()
      setBaja(null)
      setMotivoBaja('')
      setRecarga((valor) => valor + 1)
      onChanged?.()
    } catch (err) {
      if (err.status === 401) {
        onLogout?.()
        return
      }
      setErrorAccion(err.message || 'No se pudo dar de baja la unidad.')
    } finally {
      setAccionId(null)
    }
  }

  async function reactivar(unidad) {
    setAccionId(unidad.unidadId)
    setErrorAccion('')
    try {
      await cambiarEstadoUnidad(unidad.unidadId, { activo: true }, token)
      notificar(`Unidad ${unidad.codigo} reactivada`)
      setRecarga((valor) => valor + 1)
      onChanged?.()
    } catch (err) {
      if (err.status === 401) {
        onLogout?.()
        return
      }
      setErrorAccion(err.message || 'No se pudo reactivar la unidad.')
    } finally {
      setAccionId(null)
    }
  }

  const filtroTexto = filtro.trim().toLowerCase()
  const visibles = unidades.filter((unidad) => {
    if (elementoFiltro != null && unidad.elementoId !== elementoFiltro) return false
    if (!filtroTexto) return true
    return [unidad.codigo, unidad.elementoNombre, unidad.categoriaNombre]
      .some((valor) => String(valor ?? '').toLowerCase().includes(filtroTexto))
  })
  const nombreFiltro = filtroInicial?.elementoNombre
    || unidades.find((u) => u.elementoId === elementoFiltro)?.elementoNombre
  const puedeGuardar = Boolean(codigo.trim() && seleccionado) && !guardando

  return (
    <div
      className="inventario__modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unidades-titulo"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="inventario__modal-panel">
        <header className="inventario__modal-cabecera">
          <div>
            <h3 id="unidades-titulo">Unidades del espacio</h3>
            <p>
              {status === 'ready' ? `${unidades.length} unidad${unidades.length === 1 ? '' : 'es'} registrada${unidades.length === 1 ? '' : 's'}` : 'Cargando unidades…'}
            </p>
          </div>
          <button
            ref={cerrarRef}
            type="button"
            className="inventario__modal-cerrar"
            onClick={onClose}
            aria-label="Cerrar unidades del espacio"
          >
            <IconoCerrar />
          </button>
        </header>

        <div className="inventario__modal-cuerpo">
          <div className="inventario__modal-barra">
            <input
              type="search"
              className="inventario__filtro inventario__filtro--modal"
              placeholder="Buscar por código, elemento o categoría…"
              value={filtro}
              onChange={(event) => setFiltro(event.target.value)}
              aria-label="Filtrar unidades"
            />
            <button type="button" className="inventario__boton inventario__boton--primario" onClick={abrirCrear}>
              + Unidad
            </button>
          </div>

          {elementoFiltro != null && (
            <div className="inventario__chip-filtro">
              <span>Mostrando: {nombreFiltro || 'tipo seleccionado'}</span>
              <button type="button" onClick={() => setElementoFiltro(null)}>
                Ver todas
              </button>
            </div>
          )}

          {feedback && (
            <p className="inventario__feedback" role="status">
              {feedback}
            </p>
          )}
          {errorAccion && (
            <p className="espacios-inline-error" role="alert">
              {errorAccion}
            </p>
          )}

          {baja && (
            <form className="inventario-form inventario-form--baja" onSubmit={confirmarBaja}>
              <h4>Dar de baja la unidad {baja.codigo}</h4>
              <label className="inventario-form__campo">
                Motivo de la baja
                <textarea
                  value={motivoBaja}
                  maxLength={300}
                  rows={2}
                  onChange={(event) => setMotivoBaja(event.target.value)}
                  placeholder="Explica por qué se desactiva este objeto"
                  autoFocus
                />
              </label>
              <div className="inventario-form__acciones">
                <button
                  type="submit"
                  className="inventario__boton inventario__boton--primario"
                  disabled={accionId === baja.unidadId || !motivoBaja.trim()}
                >
                  {accionId === baja.unidadId ? 'Dando de baja…' : 'Confirmar baja'}
                </button>
                <button
                  type="button"
                  className="espacios-action"
                  onClick={cancelarBaja}
                  disabled={accionId === baja.unidadId}
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          {formAbierto && (
            <form className="inventario-form" onSubmit={guardar} noValidate>
              <h4>{editando ? `Editar unidad ${editando.codigo}` : 'Nueva unidad'}</h4>
              <div className="inventario-form__campos">
                <label className="inventario-form__campo">
                  Código
                  <input
                    ref={codigoRef}
                    type="text"
                    maxLength={100}
                    value={codigo}
                    onChange={(event) => setCodigo(event.target.value)}
                    placeholder="Ej. A-101-PC-01"
                  />
                </label>
                <div className="inventario-form__campo inventario__buscador" ref={buscadorRef}>
                  <label htmlFor="unidad-elemento">Tipo de elemento</label>
                  <input
                    id="unidad-elemento"
                    type="text"
                    value={busqueda}
                    onChange={(event) => {
                      setBusqueda(event.target.value)
                      setSeleccionado(null)
                      setDropdown(true)
                    }}
                    onFocus={() => setDropdown(true)}
                    placeholder="Buscar en el catálogo…"
                    aria-label="Buscar tipo de elemento en el catálogo"
                    aria-expanded={dropdown}
                  />
                  {dropdown && resultados.length > 0 && (
                    <ul className="inventario__dropdown">
                      {resultados.map((elemento) => (
                        <li key={elemento.id}>
                          <button type="button" onClick={() => elegirElemento(elemento)}>
                            <span>{elemento.nombre}</span>
                            <CategoriaBadge
                              nombre={elemento.categoriaNombre}
                              color={elemento.categoriaColor}
                              icono={elemento.categoriaIcono}
                            />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {seleccionado && (
                <p className="inventario-form__seleccion">
                  Tipo seleccionado: <strong>{seleccionado.nombre}</strong>
                </p>
              )}
              {formError && (
                <p className="inventario-form__error" role="alert">
                  {formError}
                </p>
              )}

              <div className="inventario-form__acciones">
                <button
                  type="submit"
                  className="inventario__boton inventario__boton--primario"
                  disabled={!puedeGuardar}
                >
                  {guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear unidad'}
                </button>
                <button
                  type="button"
                  className="espacios-action"
                  onClick={cerrarFormulario}
                  disabled={guardando}
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          {status === 'loading' && <p className="espacios-state">Cargando unidades…</p>}
          {status === 'error' && (
            <p className="espacios-state espacios-state--error">{error}</p>
          )}

          {status === 'ready' && (unidades.length === 0 ? (
            <p className="inventario__vacio">
              Este espacio todavía no tiene unidades. Crea una con “+ Unidad”. Las cargas masivas se hacen en el Catálogo.
            </p>
          ) : visibles.length === 0 ? (
            <p className="inventario__vacio">Ninguna unidad coincide con la búsqueda.</p>
          ) : (
            <table className="inventario__tabla">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Elemento / tipo</th>
                  <th>Categoría</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {visibles.map((unidad) => {
                  const enCurso = accionId === unidad.unidadId
                  const inactiva = unidad.activo === false
                  return (
                    <tr key={unidad.unidadId} className={inactiva ? 'inventario-row--inactivo' : ''}>
                      <td className="inventario__codigo">{unidad.codigo}</td>
                      <td>{unidad.elementoNombre}</td>
                      <td>
                        <CategoriaBadge
                          nombre={unidad.categoriaNombre}
                          color={unidad.categoriaColor}
                          icono={unidad.categoriaIcono}
                        />
                      </td>
                      <td>
                        <span
                          className={`unidad-estado unidad-estado--${inactiva ? 'inactiva' : 'activa'}`}
                          title={inactiva && unidad.notas ? unidad.notas : undefined}
                        >
                          {inactiva ? 'Inactiva' : 'Activa'}
                        </span>
                      </td>
                      <td className="inventario__acciones">
                        <button
                          type="button"
                          className="espacios-action"
                          onClick={() => abrirEditar(unidad)}
                          disabled={enCurso}
                        >
                          Editar
                        </button>
                        {inactiva ? (
                          <button
                            type="button"
                            className="espacios-action"
                            onClick={() => reactivar(unidad)}
                            disabled={enCurso}
                          >
                            {enCurso ? 'Reactivando…' : 'Reactivar'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="espacios-action espacios-action--danger"
                            onClick={() => abrirBaja(unidad)}
                            disabled={enCurso}
                          >
                            Desactivar
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          ))}
        </div>
      </div>
    </div>
  )
}
