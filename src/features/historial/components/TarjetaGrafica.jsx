import { useState } from 'react'
import GraficaBarras from './GraficaBarras.jsx'
import GraficaDona from './GraficaDona.jsx'
import GraficaLinea from './GraficaLinea.jsx'
import { etiquetaMes } from '../utils/historial'

// Tarjeta con selector de tipo de gráfico para distribuciones y rankings.
export function TarjetaConteo({ titulo, datos = [], onSeleccionar, formatearValor, vacio }) {
  const [tipo, setTipo] = useState('barras')
  return (
    <section className="historial-chart-card" aria-label={titulo}>
      <header className="historial-chart-head">
        <h3>{titulo}</h3>
        <label className="historial-chart-tipo">
          Tipo de gráfico
          <select value={tipo} onChange={(evento) => setTipo(evento.target.value)}>
            <option value="barras">Barras</option>
            <option value="dona">Dona</option>
          </select>
        </label>
      </header>
      {tipo === 'barras'
        ? <GraficaBarras datos={datos} formatearValor={formatearValor} onSeleccionar={onSeleccionar} vacio={vacio} />
        : <GraficaDona datos={datos} vacio={vacio} />}
    </section>
  )
}

// Tarjeta para series temporales: línea o barras sobre los mismos puntos.
export function TarjetaSerie({ titulo, puntos = [], vacio }) {
  const [tipo, setTipo] = useState('linea')
  return (
    <section className="historial-chart-card" aria-label={titulo}>
      <header className="historial-chart-head">
        <h3>{titulo}</h3>
        <label className="historial-chart-tipo">
          Tipo de gráfico
          <select value={tipo} onChange={(evento) => setTipo(evento.target.value)}>
            <option value="linea">Línea</option>
            <option value="barras">Barras</option>
          </select>
        </label>
      </header>
      {tipo === 'linea'
        ? <GraficaLinea puntos={puntos} vacio={vacio} />
        : <GraficaBarras datos={puntos.map((punto) => ({ etiqueta: etiquetaMes(punto.mes), valor: punto.total }))} vacio={vacio} />}
    </section>
  )
}
