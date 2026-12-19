import { useEffect, useMemo, useState } from 'react'
import {
  descargarArchivo,
  exportarReportes,
  exportarReservas,
  resumenReportes,
  resumenReservas,
} from '../services/historialApi.js'
import { completarSerieMensual, formatearHoras, formatearNumero, rangoDelMes, rangoPreset } from '../utils/historial.js'
import { TarjetaConteo, TarjetaSerie } from '../components/TarjetaGrafica.jsx'
import TarjetaKpi from '../components/TarjetaKpi.jsx'
import { listarEspacios } from '../../espacios/services/espaciosApi.js'
import '../styles/historial.css'

const ESTADOS = {
  reservas: [['', 'Todos'], ['CONFIRMADA', 'Confirmada'], ['CANCELADA', 'Cancelada'], ['LIBERADA', 'Liberada']],
  reportes: [['', 'Todos'], ['PENDIENTE', 'Pendiente'], ['COMPLETADO', 'Completado']],
}

const PRESETS = [
  ['', 'Personalizado'],
  ['este-mes', 'Este mes'],
  ['este-anio', 'Este año'],
  ['anio-anterior', 'Año anterior'],
  ['ultimos-12', 'Últimos 12 meses'],
]

export default function HistorialPage({ token, sedeId }) {
  const [vista, setVista] = useState('reservas')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [mes, setMes] = useState('')
  const [anio, setAnio] = useState('')
  const [preset, setPreset] = useState('')
  const [espacioId, setEspacioId] = useState('')
  const [estado, setEstado] = useState('')
  const [alcance, setAlcance] = useState('TODO')
  const [espacios, setEspacios] = useState([])
  const [datos, setDatos] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [descargando, setDescargando] = useState(false)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')

  const filtros = { desde, hasta, espacioId, estado }
  const anios = useMemo(() => {
    const actual = new Date().getFullYear()
    return [actual, actual - 1, actual - 2, actual - 3, actual - 4]
  }, [])

  useEffect(() => {
    let vivo = true
    listarEspacios({ sedeId, size: 200 })
      .then((respuesta) => { if (vivo) setEspacios(respuesta?.content ?? []) })
      .catch(() => { /* el filtro es opcional: sin datos se consulta toda la sede */ })
    return () => { vivo = false }
  }, [sedeId])

  useEffect(() => {
    const control = new AbortController()
    setCargando(true)
    setError('')
    const consultar = vista === 'reservas' ? resumenReservas : resumenReportes
    consultar(filtros, token, control.signal)
      .then((respuesta) => { if (!control.signal.aborted) setDatos(respuesta) })
      .catch((fallo) => {
        if (control.signal.aborted || fallo.name === 'AbortError') return
        setDatos(null)
        setError(fallo.message)
      })
      .finally(() => { if (!control.signal.aborted) setCargando(false) })
    return () => control.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vista, desde, hasta, espacioId, estado, token])

  function aplicarPreset(clave) {
    setPreset(clave)
    setMes('')
    setAnio('')
    const rango = rangoPreset(clave)
    setDesde(rango.desde)
    setHasta(rango.hasta)
  }

  function aplicarMes(valor) {
    setMes(valor)
    setPreset('')
    setAnio('')
    if (!valor) { setDesde(''); setHasta(''); return }
    const rango = rangoDelMes(valor)
    setDesde(rango.desde ?? '')
    setHasta(rango.hasta ?? '')
  }

  function aplicarAnio(valor) {
    setAnio(valor)
    setMes('')
    setPreset('')
    if (!valor) { setDesde(''); setHasta(''); return }
    setDesde(`${valor}-01-01`)
    setHasta(`${valor}-12-31`)
  }

  function limpiar() {
    setDesde(''); setHasta(''); setMes(''); setAnio(''); setPreset(''); setEspacioId(''); setEstado('')
  }

  async function descargar() {
    if (descargando) return
    setDescargando(true)
    setError('')
    setAviso('')
    try {
      const blob = vista === 'reservas'
        ? await exportarReservas(filtros, alcance, token)
        : await exportarReportes(filtros, alcance, token)
      descargarArchivo(blob, `historial-${vista}-${new Date().toISOString().slice(0, 10)}.xlsx`)
      setAviso('Excel generado con los filtros seleccionados.')
    } catch (fallo) {
      setError(fallo.message)
    } finally {
      setDescargando(false)
    }
  }

  const esReservas = vista === 'reservas'
  // Evita montar una vista con la forma de datos de la otra pestaña.
  const datosValidos = Boolean(datos) && (esReservas
    ? Array.isArray(datos.porEstado) && Array.isArray(datos.porRol) && Array.isArray(datos.topEspacios)
    : Array.isArray(datos.porEstado) && Array.isArray(datos.porTipo) && Array.isArray(datos.topElementos))

  return (
    <section className="historial-page" aria-labelledby="historial-title" aria-busy={cargando}>
      <header className="historial-header">
        <p className="historial-eyebrow">Trazabilidad</p>
        <h1 id="historial-title" tabIndex={-1}>Historial</h1>
        <p>Consulta histórica de reservas y reportes por fechas, espacio o estado, con descarga en Excel.</p>
      </header>

      <div className="historial-tabs" role="tablist" aria-label="Tipo de historial">
        {['reservas', 'reportes'].map((tipo) => (
          <button
            key={tipo}
            type="button"
            role="tab"
            aria-selected={vista === tipo}
            className={`historial-tab${vista === tipo ? ' is-active' : ''}`}
            onClick={() => { setVista(tipo); setEstado(''); setAviso(''); setDatos(null) }}
          >
            {tipo === 'reservas' ? 'Reservas' : 'Reportes'}
          </button>
        ))}
      </div>

      <div className="historial-filtros" role="group" aria-label="Filtros del historial">
        <label>
          Desde
          <input type="date" value={desde} max={hasta || undefined}
            onChange={(evento) => { setDesde(evento.target.value); setMes(''); setAnio(''); setPreset('') }} />
        </label>
        <label>
          Hasta
          <input type="date" value={hasta} min={desde || undefined}
            onChange={(evento) => { setHasta(evento.target.value); setMes(''); setAnio(''); setPreset('') }} />
        </label>
        <label>
          Acceso rápido
          <select value={preset} onChange={(evento) => aplicarPreset(evento.target.value)}>
            {PRESETS.map(([valor, texto]) => <option key={valor || 'personalizado'} value={valor}>{texto}</option>)}
          </select>
        </label>
        <label>
          Mes
          <input type="month" value={mes} onChange={(evento) => aplicarMes(evento.target.value)} />
        </label>
        <label>
          Año
          <select value={anio} onChange={(evento) => aplicarAnio(evento.target.value)}>
            <option value="">Todos</option>
            {anios.map((valor) => <option key={valor} value={valor}>{valor}</option>)}
          </select>
        </label>
        <label>
          Espacio
          <select value={espacioId} onChange={(evento) => setEspacioId(evento.target.value)}>
            <option value="">Todos</option>
            {espacios.map((espacio) => (
              <option key={espacio.id} value={espacio.id}>{espacio.nombre}</option>
            ))}
          </select>
        </label>
        <label>
          Estado
          <select value={estado} onChange={(evento) => setEstado(evento.target.value)}>
            {ESTADOS[vista].map(([valor, texto]) => (
              <option key={valor || 'todos'} value={valor}>{texto}</option>
            ))}
          </select>
        </label>
        <button type="button" className="historial-button historial-button--secondary" onClick={limpiar}>
          Limpiar filtros
        </button>
      </div>

      <div className="historial-export" role="group" aria-label="Descarga del historial">
        <label>
          Contenido del Excel
          <select value={alcance} onChange={(evento) => setAlcance(evento.target.value)}>
            <option value="TODO">Resumen + detalle</option>
            <option value="RESUMEN">Solo resumen</option>
            <option value="DETALLE">Solo detalle</option>
          </select>
        </label>
        <button type="button" className="historial-button" disabled={descargando} onClick={descargar}>
          {descargando ? 'Generando…' : 'Descargar Excel'}
        </button>
        <p className="historial-hint">El archivo respeta los filtros seleccionados.</p>
      </div>

      {aviso && <p role="status" className="historial-aviso">{aviso}</p>}
      {error && <p role="alert" className="historial-error">{error}</p>}

      {!datos && cargando && <p role="status" className="historial-cargando">Consultando historial…</p>}
      {datos && datosValidos && esReservas && <ResumenReservas datos={datos} onEspacio={setEspacioId} />}
      {datos && datosValidos && !esReservas && <ResumenReportes datos={datos} onEspacio={setEspacioId} />}
      {datos && !datosValidos && (
        <p role="alert" className="historial-error">
          La respuesta del servidor no tiene el formato esperado. Vuelve a consultar.
        </p>
      )}
    </section>
  )
}

function Rango({ datos }) {
  return <p className="historial-rango">Mostrando {datos.desde} a {datos.hasta}</p>
}

function aConteo(lista = [], conDetalle) {
  return lista.map((item) => ({
    // UsoEspacio trae nombre/bloque; Conteo trae etiqueta.
    etiqueta: item.etiqueta ?? (item.bloque ? `${item.nombre} · ${item.bloque}` : item.nombre),
    valor: item.total,
    detalle: conDetalle ? conDetalle(item) : undefined,
    id: item.espacioId ?? undefined,
  }))
}

export function ResumenReservas({ datos, onEspacio }) {
  const masUsado = datos.topEspacios?.[0]
  return (
    <>
      <Rango datos={datos} />
      <div className="historial-kpis">
        <TarjetaKpi titulo="Reservas" valor={formatearNumero(datos.total)} />
        <TarjetaKpi titulo="Horas reservadas" valor={formatearHoras(datos.horas)} />
        <TarjetaKpi titulo="Canceladas" valor={formatearNumero(datos.canceladas)} />
        <TarjetaKpi
          titulo="Salón más usado"
          valor={masUsado?.nombre ?? '—'}
          detalle={masUsado ? `${formatearNumero(masUsado.total)} usos (reservas + clases)` : 'Sin datos'}
        />
      </div>
      <div className="historial-grid">
        <TarjetaConteo
          titulo="Salones más usados"
          datos={aConteo(datos.topEspacios, (x) => formatearHoras(x.horas))}
          onSeleccionar={(dato) => dato.id && onEspacio(String(dato.id))}
        />
        <TarjetaSerie titulo="Evolución mensual" puntos={completarSerieMensual(datos.porMes)} />
        <TarjetaConteo
          titulo="Distribución por estado"
          datos={datos.porEstado.map((item) => ({ etiqueta: item.etiqueta, valor: item.total }))}
        />
        <TarjetaConteo
          titulo="Personas con más reservas"
          datos={(datos.topSolicitantes ?? []).map((item) => ({
            etiqueta: item.nombre,
            valor: item.total,
            detalle: `${item.rol} · ${formatearHoras(item.horas)}`,
          }))}
        />
        <TarjetaConteo
          titulo="Personas con más asignaciones de clase"
          datos={(datos.topAsignadores ?? []).map((item) => ({
            etiqueta: item.nombre,
            valor: item.total,
            detalle: item.rol ? `${item.rol} · ${formatearHoras(item.horas)}` : formatearHoras(item.horas),
          }))}
        />
        <TarjetaConteo
          titulo="Por rol del solicitante"
          datos={datos.porRol.map((item) => ({ etiqueta: item.etiqueta, valor: item.total }))}
        />
        <TarjetaConteo
          titulo="Horas de inicio más solicitadas"
          datos={datos.porHora.map((item) => ({ etiqueta: item.etiqueta, valor: item.total }))}
        />
      </div>
    </>
  )
}

export function ResumenReportes({ datos, onEspacio }) {
  const masDanado = datos.topElementos?.[0]
  const completadores = datos.topCompletadores ?? []
  const completadoresPorAnomalia = datos.completadoresPorAnomalia ?? []
  return (
    <>
      <Rango datos={datos} />
      <div className="historial-kpis">
        <TarjetaKpi titulo="Reportes" valor={formatearNumero(datos.total)} />
        <TarjetaKpi titulo="Pendientes" valor={formatearNumero(datos.pendientes)} />
        <TarjetaKpi titulo="Completados" valor={formatearNumero(datos.completados)} />
        <TarjetaKpi
          titulo="Elemento más dañado"
          valor={masDanado?.etiqueta ?? '—'}
          detalle={masDanado ? `${formatearNumero(masDanado.total)} reportes` : 'Sin datos'}
        />
      </div>
      <div className="historial-grid">
        <TarjetaConteo
          titulo="Elementos más dañados (inventario del salón)"
          datos={(datos.topElementos ?? []).map((item) => ({
            etiqueta: item.etiqueta,
            valor: item.total,
            detalle: [
              item.espacios && `Espacios: ${item.espacios}`,
              item.tipos && `Tipos: ${item.tipos}`,
            ].filter(Boolean).join(' · ') || undefined,
          }))}
        />
        <TarjetaSerie titulo="Evolución mensual" puntos={completarSerieMensual(datos.porMes)} />
        <TarjetaConteo
          titulo="Distribución por estado"
          datos={datos.porEstado.map((item) => ({ etiqueta: item.etiqueta, valor: item.total }))}
        />
        <TarjetaConteo
          titulo="Por tipo de anomalía"
          datos={datos.porTipo.map((item) => ({ etiqueta: item.etiqueta, valor: item.total }))}
        />
        <TarjetaConteo
          titulo="Espacios con más reportes"
          datos={aConteo(datos.topEspacios)}
          onSeleccionar={(dato) => dato.id && onEspacio(String(dato.id))}
        />
        <TarjetaConteo
          titulo="Personas que más reportes completaron"
          datos={completadores.map((item) => ({
            etiqueta: item.nombre,
            valor: item.total,
            detalle: item.rol || undefined,
          }))}
        />
      </div>
      <section className="historial-chart-card" aria-label="Reportes completados por anomalía">
        <header className="historial-chart-head"><h3>Reportes completados por anomalía</h3></header>
        {completadoresPorAnomalia.length === 0 ? (
          <p className="historial-empty">Sin datos en el rango.</p>
        ) : (
          <div className="historial-tabla-wrap">
            <table className="historial-tabla">
              <thead><tr><th>Persona</th><th>Anomalía</th><th>Completados</th></tr></thead>
              <tbody>
                {completadoresPorAnomalia.map((item, indice) => (
                  <tr key={`${item.nombre}-${item.anomalia}-${indice}`}>
                    <td>{item.nombre}</td><td>{item.anomalia}</td><td>{item.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
