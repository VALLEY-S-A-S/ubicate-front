import { useId, useState } from 'react'
import { etiquetaMes, formatearNumero } from '../utils/historial'

// Línea de evolución mensual en SVG con área degradada y lectura al pasar el
// mouse. Si hay un solo punto se dibuja centrado para no inventar una recta.
export default function GraficaLinea({ titulo, puntos = [], vacio = 'Sin datos en el rango.' }) {
  const [activo, setActivo] = useState(null)
  const gradiente = `historial-gradiente-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const ANCHO = 640
  const ALTO = 200
  const margen = { sup: 18, der: 18, inf: 28, izq: 44 }
  const interiorAncho = ANCHO - margen.izq - margen.der
  const interiorAlto = ALTO - margen.sup - margen.inf
  const maximo = Math.max(1, ...puntos.map((p) => Number(p.total) || 0))
  const equis = (i) => margen.izq + (puntos.length <= 1 ? interiorAncho / 2 : (i / (puntos.length - 1)) * interiorAncho)
  const ye = (valor) => margen.sup + interiorAlto - ((Number(valor) || 0) / maximo) * interiorAlto
  const trazo = puntos.map((p, i) => `${i ? 'L' : 'M'}${equis(i).toFixed(1)},${ye(p.total).toFixed(1)}`).join(' ')
  const area = puntos.length
    ? `${trazo} L${equis(puntos.length - 1).toFixed(1)},${margen.sup + interiorAlto} L${equis(0).toFixed(1)},${margen.sup + interiorAlto} Z`
    : ''
  const saltoEtiquetas = Math.max(1, Math.ceil(puntos.length / 6))
  const anchoHueco = puntos.length > 1 ? interiorAncho / (puntos.length - 1) : interiorAncho

  return (
    <figure className="historial-chart">
      {titulo && <figcaption>{titulo}</figcaption>}
      {puntos.length === 0 ? (
        <p className="historial-empty">{vacio}</p>
      ) : (
        <>
          <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} role="img" aria-label={titulo} className="historial-linea">
            <defs>
              <linearGradient id={gradiente} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--historial-acento)" stopOpacity="0.35" />
                <stop offset="100%" stopColor="var(--historial-acento)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0, 0.5, 1].map((fraccion) => (
              <g key={fraccion}>
                <line
                  x1={margen.izq} x2={ANCHO - margen.der}
                  y1={ye(maximo * fraccion)} y2={ye(maximo * fraccion)}
                  className="historial-linea-guia"
                />
                <text x={margen.izq - 8} y={ye(maximo * fraccion) + 4} textAnchor="end" className="historial-linea-eje">
                  {Math.round(maximo * fraccion)}
                </text>
              </g>
            ))}
            <path d={area} fill={`url(#${gradiente})`} />
            <path d={trazo} className="historial-linea-trazo" />
            {puntos.map((punto, indice) => (
              <g key={punto.mes}>
                <circle
                  cx={equis(indice)} cy={ye(punto.total)}
                  r={activo === indice ? 5.5 : 3.5}
                  className="historial-linea-punto"
                >
                  <title>{`${etiquetaMes(punto.mes)}: ${formatearNumero(punto.total)}`}</title>
                </circle>
                <rect
                  x={equis(indice) - anchoHueco / 2} y={margen.sup}
                  width={anchoHueco} height={interiorAlto} fill="transparent"
                  onMouseEnter={() => setActivo(indice)}
                  onMouseLeave={() => setActivo(null)}
                />
              </g>
            ))}
            {puntos.map((punto, indice) => (indice % saltoEtiquetas === 0 ? (
              <text key={punto.mes} x={equis(indice)} y={ALTO - 8} textAnchor="middle" className="historial-linea-eje">
                {etiquetaMes(punto.mes)}
              </text>
            ) : null))}
          </svg>
          <output className="historial-linea-lectura" aria-live="polite">
            {activo != null && puntos[activo]
              ? `${etiquetaMes(puntos[activo].mes)}: ${formatearNumero(puntos[activo].total)}`
              : 'Pasa el cursor sobre la gráfica para ver cada mes.'}
          </output>
        </>
      )}
    </figure>
  )
}
