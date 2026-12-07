import { useEffect, useState } from 'react'
import {
  activarPeriodo,
  crearPeriodo,
  editarPeriodo,
  eliminarPeriodo,
  listarPeriodos,
} from '../services/periodosApi'
import '../styles/periodos.css'

const VACIO = { nombre: '', fechaInicio: '', fechaFin: '' }

function formatearFecha(valor) {
  if (!valor) return '—'
  const [anio, mes, dia] = valor.split('-')
  return dia && mes && anio ? `${dia}/${mes}/${anio}` : valor
}

export default function PeriodoAcademicoPage({ token }) {
  const [periodos, setPeriodos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [formulario, setFormulario] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [errorFormulario, setErrorFormulario] = useState('')


  const cargar = async () => {
    setLoading(true)
    setError('')
    try {
      setPeriodos(await listarPeriodos(token))
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { cargar() }, [token])

  const abrirCrear = () => {
    setFormulario({ ...VACIO })
    setErrorFormulario('')
  }

  const abrirEditar = (periodo) => {
    setFormulario({
      id: periodo.id,
      nombre: periodo.nombre,
      fechaInicio: periodo.fechaInicio,
      fechaFin: periodo.fechaFin,
    })
    setErrorFormulario('')
  }

  const guardar = async (event) => {
    event.preventDefault()
    if (guardando) return
    setGuardando(true)
    setErrorFormulario('')
    try {
      if (formulario.id) {
        await editarPeriodo(formulario.id, formulario, token)
        setAviso('Periodo actualizado.')
      } else {
        await crearPeriodo(formulario, token)
        setAviso('Periodo creado. Actívalo cuando corresponda.')
      }
      setFormulario(null)
      await cargar()
    } catch (e) {
      setErrorFormulario(e.message)
    } finally {
      setGuardando(false)
    }
  }

  const activar = async (periodo) => {
    if (!window.confirm(`¿Activar ${periodo.nombre}? Se desactivará el periodo actual.`)) return
    try {
      await activarPeriodo(periodo.id, token)
      setAviso(`Periodo ${periodo.nombre} activado.`)
      await cargar()
    } catch (e) {
      setError(e.message)
    }
  }

  const eliminar = async (periodo) => {
    if (!window.confirm(`¿Eliminar el periodo ${periodo.nombre}?`)) return
    try {
      await eliminarPeriodo(periodo.id, token)
      setAviso('Periodo eliminado.')
      await cargar()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <section className="periodos-page">
      <header className="periodos-header">
        <div>
          <p className="page-eyebrow">Configuración académica</p>
          <h2>Periodos académicos</h2>
          <p>Define los rangos de fechas y el periodo que restringe las reservas.</p>
        </div>
        <button type="button" className="periodos-btn periodos-btn--primary" onClick={abrirCrear}>
          Nuevo periodo
        </button>
      </header>

      {aviso && <p className="periodos-aviso" role="status">{aviso}</p>}
      {error && <p className="periodos-error" role="alert">{error}</p>}

      <section className="periodos-card">
        <div className="periodos-card__head">
          <div>
            <h3 className="periodos-card__titulo">Periodos registrados</h3>
            <p className="periodos-card__detalle">
              {loading ? 'Cargando información...' : `${periodos.length} ${periodos.length === 1 ? 'periodo registrado' : 'periodos registrados'}`}
            </p>
          </div>
        </div>

        {loading ? (
          <p className="periodos-empty">Cargando periodos…</p>
        ) : periodos.length === 0 ? (
          <p className="periodos-empty">No hay periodos registrados.</p>
        ) : (
          <div className="periodos-table-wrap">
            <table className="periodos-table">
              <thead>
                <tr>
                  <th>Periodo</th>
                  <th>Inicio</th>
                  <th>Fin</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {periodos.map((periodo) => (
                  <tr key={periodo.id}>
                    <td className="periodos-table__nombre">{periodo.nombre}</td>
                    <td>{formatearFecha(periodo.fechaInicio)}</td>
                    <td>{formatearFecha(periodo.fechaFin)}</td>
                    <td>
                      <span className={`periodos-badge${periodo.activo ? ' periodos-badge--activo' : ''}`}>
                        {periodo.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td>
                      <div className="periodos-acciones">
                        {!periodo.activo && (
                          <button type="button" className="periodos-action" onClick={() => activar(periodo)}>
                            Activar
                          </button>
                        )}
                        <button type="button" className="periodos-action" onClick={() => abrirEditar(periodo)}>
                          Editar
                        </button>
                        {!periodo.activo && (
                          <button type="button" className="periodos-action periodos-action--danger" onClick={() => eliminar(periodo)}>
                            Eliminar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {formulario && (
        <div className="periodos-modal" role="presentation">
          <form className="periodos-modal__content" onSubmit={guardar}>
            <h3>{formulario.id ? 'Editar periodo' : 'Nuevo periodo'}</h3>
            <label>
              Nombre
              <input
                value={formulario.nombre}
                onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })}
                placeholder="2027-1"
                required
              />
            </label>
            <label>
              Fecha de inicio
              <input
                type="date"
                value={formulario.fechaInicio}
                onChange={(e) => setFormulario({ ...formulario, fechaInicio: e.target.value })}
                required
              />
            </label>
            <label>
              Fecha de fin
              <input
                type="date"
                value={formulario.fechaFin}
                onChange={(e) => setFormulario({ ...formulario, fechaFin: e.target.value })}
                required
              />
            </label>
            {errorFormulario && <p className="periodos-error" role="alert">{errorFormulario}</p>}
            <div className="periodos-modal__acciones">
              <button type="button" className="periodos-btn" onClick={() => setFormulario(null)} disabled={guardando}>
                Cancelar
              </button>
              <button type="submit" className="periodos-btn periodos-btn--primary" disabled={guardando}>
                {guardando ? 'Guardando…' : 'Guardar'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  )
}
