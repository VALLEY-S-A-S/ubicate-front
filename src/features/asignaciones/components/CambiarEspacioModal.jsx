import { useEffect, useMemo, useState } from 'react'
import { colorDocente, formatearHora, nombreDia } from '../utils/horario.js'

function metaEspacio(espacio) {
  const partes = []
  if (espacio.tipoEspacioNombre) partes.push(espacio.tipoEspacioNombre)
  if (espacio.bloqueNombre) partes.push(espacio.bloqueNombre)
  if (espacio.pisoNumero != null) partes.push(`Piso ${espacio.pisoNumero}`)
  return partes.join(' · ') || 'Sin ubicación'
}

function textoConflicto(conflicto) {
  return [
    conflicto.asignatura,
    conflicto.grupo,
    conflicto.docente,
    `${formatearHora(conflicto.horaInicio)} - ${formatearHora(conflicto.horaFin)}`,
  ]
    .filter(Boolean)
    .join(' · ')
}

export default function CambiarEspacioModal({
  asignacion,
  candidatos = [],
  candidatosCargando = false,
  candidatosError = '',
  dias = [],
  onConfirm,
  onClose,
}) {
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase()
    if (!texto) return candidatos

    return candidatos.filter((espacio) =>
      [
        espacio.nombre,
        espacio.codigo,
        espacio.bloqueNombre,
        espacio.tipoEspacioNombre,
        espacio.pisoNumero != null ? `piso ${espacio.pisoNumero}` : '',
        ...(espacio.conflictos ?? []).map(textoConflicto),
      ]
        .join(' ')
        .toLowerCase()
        .includes(texto),
    )
  }, [candidatos, busqueda])

  if (!asignacion) return null

  const { espacio: espacioActual, ocupacion } = asignacion
  const libres = filtrados.filter(
    (espacio) => espacio.estado !== 'SOLAPAMIENTO_ACADEMICO',
  )
  const solapados = filtrados.filter(
    (espacio) => espacio.estado === 'SOLAPAMIENTO_ACADEMICO',
  )

  function opcion(espacio, conSolapamiento = false) {
    return (
      <li key={espacio.espacioId}>
        <button
          type="button"
          className={`cambiar-espacio__opcion${
            conSolapamiento ? ' cambiar-espacio__opcion--solapada' : ''
          }`}
          onClick={() => onConfirm?.(espacio)}
        >
          <span className="cambiar-espacio__opcion-nombre">
            {espacio.nombre}
            {conSolapamiento && (
              <span className="cambiar-espacio__etiqueta">Solapamiento</span>
            )}
          </span>
          <span className="cambiar-espacio__opcion-meta">
            {metaEspacio(espacio)}
            {espacio.codigo ? ` · ${espacio.codigo}` : ''}
          </span>
          {conSolapamiento && (espacio.conflictos ?? []).length > 0 && (
            <span className="cambiar-espacio__conflictos">
              {espacio.conflictos.map((conflicto) => (
                <span
                  key={conflicto.franjaId}
                  className="cambiar-espacio__conflicto"
                >
                  {textoConflicto(conflicto)}
                </span>
              ))}
            </span>
          )}
        </button>
      </li>
    )
  }

  return (
    <div
      className="horario-detalle"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.()
      }}
    >
      <div
        className="horario-detalle__contenido cambiar-espacio"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cambiar-espacio-titulo"
      >
        <header className="horario-detalle__cabecera">
          <div>
            <p className="horario-detalle__codigo">Editar asignación</p>
            <h3 id="cambiar-espacio-titulo">Cambiar espacio</h3>
          </div>
          <button
            type="button"
            className="horario-detalle__cerrar"
            onClick={onClose}
            aria-label="Cerrar"
          >
            ×
          </button>
        </header>

        <div
          className="cambiar-espacio__resumen"
          style={{ '--evento-color': colorDocente(ocupacion?.docenteNombre) }}
        >
          <span className="cambiar-espacio__docente">
            {ocupacion?.docenteNombre ?? 'Sin docente'}
          </span>
          <span className="cambiar-espacio__materia">
            {ocupacion?.titulo ?? 'Asignación'}
            {ocupacion?.grupoCodigo ? ` · ${ocupacion.grupoCodigo}` : ''}
          </span>
          {ocupacion?.programaNombre && (
            <span className="cambiar-espacio__meta">{ocupacion.programaNombre}</span>
          )}
          <span className="cambiar-espacio__meta">
            {nombreDia(ocupacion?.diaSemana, dias)} ·{' '}
            {formatearHora(ocupacion?.horaInicio)} - {formatearHora(ocupacion?.horaFin)}
          </span>
          <span className="cambiar-espacio__actual">
            Espacio actual: <strong>{espacioActual?.nombre ?? 'Sin espacio'}</strong>
          </span>
        </div>

        <label className="cambiar-espacio__campo">
          <span>Buscar espacio disponible</span>
          <input
            type="search"
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Nombre, código, bloque o piso…"
            aria-label="Buscar espacio disponible"
          />
        </label>

        {candidatosCargando && (
          <p className="cambiar-espacio__vacio" role="status">
            Cargando espacios…
          </p>
        )}

        {!candidatosCargando && candidatosError && (
          <p className="cambiar-espacio__vacio" role="alert">
            {candidatosError}
          </p>
        )}

        {!candidatosCargando && !candidatosError && filtrados.length === 0 && (
          <p className="cambiar-espacio__vacio" role="status">
            {candidatos.length === 0
              ? 'No hay espacios disponibles para este día y horario.'
              : 'Ningún espacio coincide con la búsqueda.'}
          </p>
        )}

        {!candidatosCargando && !candidatosError && libres.length > 0 && (
          <section className="cambiar-espacio__seccion">
            <h4 className="cambiar-espacio__seccion-titulo">Sin solapamiento</h4>
            <ul className="cambiar-espacio__lista">
              {libres.map((espacio) => opcion(espacio))}
            </ul>
          </section>
        )}

        {!candidatosCargando && !candidatosError && solapados.length > 0 && (
          <section className="cambiar-espacio__seccion">
            <h4 className="cambiar-espacio__seccion-titulo">
              Con solapamiento académico
            </h4>
            <p className="cambiar-espacio__seccion-nota">
              Estos salones ya tienen otra clase en el mismo horario. Puedes
              asignarlos; la clase que ya está ahí seguirá visible en la grilla.
            </p>
            <ul className="cambiar-espacio__lista">
              {solapados.map((espacio) => opcion(espacio, true))}
            </ul>
          </section>
        )}

        <div className="horario-detalle__acciones">
          <button type="button" className="horario-detalle__boton" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  )
}
