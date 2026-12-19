import { PALETA, porcentaje } from '../utils/historial'

// Dona en SVG con leyenda y porcentajes. Los segmentos se dibujan con
// strokeDasharray sobre un mismo círculo, sin dependencias externas.
export default function GraficaDona({ titulo, datos = [], vacio = 'Sin datos en el rango.' }) {
  const total = datos.reduce((suma, dato) => suma + (Number(dato.valor) || 0), 0)
  const RADIO = 70
  const circunferencia = 2 * Math.PI * RADIO
  const fracciones = datos.map((dato) => (total ? (Number(dato.valor) || 0) / total : 0))
  const segmentos = datos.map((dato, indice) => {
    const anterior = fracciones.slice(0, indice).reduce((suma, fraccion) => suma + fraccion, 0)
    return {
      ...dato,
      color: PALETA[indice % PALETA.length],
      largo: fracciones[indice] * circunferencia,
      desplazamiento: -anterior * circunferencia,
    }
  })

  return (
    <figure className="historial-chart">
      {titulo && <figcaption>{titulo}</figcaption>}
      {datos.length === 0 ? (
        <p className="historial-empty">{vacio}</p>
      ) : (
        <div className="historial-dona">
          <svg viewBox="0 0 200 200" role="img" aria-label={titulo} className="historial-dona-svg">
            <circle cx="100" cy="100" r={RADIO} className="historial-dona-fondo" />
            {segmentos.map((segmento) => (
              <circle
                key={segmento.etiqueta}
                cx="100" cy="100" r={RADIO} fill="none"
                stroke={segmento.color} strokeWidth="26"
                strokeDasharray={`${segmento.largo} ${circunferencia - segmento.largo}`}
                strokeDashoffset={segmento.desplazamiento}
                transform="rotate(-90 100 100)"
                className="historial-dona-segmento"
              >
                <title>{`${segmento.etiqueta}: ${segmento.valor}`}</title>
              </circle>
            ))}
            <text x="100" y="98" textAnchor="middle" className="historial-dona-total">{total}</text>
            <text x="100" y="118" textAnchor="middle" className="historial-dona-caption">total</text>
          </svg>
          <ul className="historial-leyenda">
            {segmentos.map((segmento) => (
              <li key={segmento.etiqueta}>
                <span className="historial-leyenda-color" style={{ background: segmento.color }} aria-hidden="true" />
                <span className="historial-leyenda-nombre">{segmento.etiqueta}</span>
                <strong>{segmento.valor} · {porcentaje(segmento.valor, total)}%</strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </figure>
  )
}
