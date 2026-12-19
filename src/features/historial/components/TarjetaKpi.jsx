export default function TarjetaKpi({ titulo, valor, detalle }) {
  return (
    <article className="historial-kpi">
      <p className="historial-kpi-titulo">{titulo}</p>
      <p className="historial-kpi-valor">{valor}</p>
      {detalle && <p className="historial-kpi-detalle">{detalle}</p>}
    </article>
  )
}
