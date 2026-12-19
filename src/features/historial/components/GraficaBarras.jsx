import { useState } from 'react'

// Barras horizontales en HTML/CSS: ligeras, accesibles y con hover.
// Cada fila puede filtrar la consulta al hacer clic (onSeleccionar).
export default function GraficaBarras({ titulo, datos = [], formatearValor = (v) => v, onSeleccionar, vacio = 'Sin datos en el rango.' }) {
  const [activo, setActivo] = useState(null)
  const maximo = Math.max(1, ...datos.map((d) => Number(d.valor) || 0))

  return (
    <figure className="historial-chart">
      {titulo && <figcaption>{titulo}</figcaption>}
      {datos.length === 0 ? (
        <p className="historial-empty">{vacio}</p>
      ) : (
        <ul className="historial-bars">
          {datos.map((dato, indice) => (
            <li key={`${dato.etiqueta}-${indice}`}>
              <button
                type="button"
                className={`historial-bar-row${activo === indice ? ' is-active' : ''}${onSeleccionar ? ' is-clickable' : ''}`}
                onMouseEnter={() => setActivo(indice)}
                onMouseLeave={() => setActivo(null)}
                onFocus={() => setActivo(indice)}
                onBlur={() => setActivo(null)}
                onClick={() => onSeleccionar?.(dato)}
                title={`${dato.etiqueta}: ${formatearValor(dato.valor)}${dato.detalle ? ` · ${dato.detalle}` : ''}`}
                aria-label={`${dato.etiqueta}: ${formatearValor(dato.valor)}${dato.detalle ? `, ${dato.detalle}` : ''}`}
              >
                <span className="historial-bar-label">{dato.etiqueta}</span>
                <span className="historial-bar-track" aria-hidden="true">
                  <span
                    className="historial-bar-fill"
                    style={{ width: `${Math.max(2, ((Number(dato.valor) || 0) / maximo) * 100)}%` }}
                  />
                </span>
                <span className="historial-bar-value">{formatearValor(dato.valor)}</span>
                {activo === indice && dato.detalle && (
                  <span className="historial-tooltip" role="tooltip">{dato.detalle}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </figure>
  )
}
