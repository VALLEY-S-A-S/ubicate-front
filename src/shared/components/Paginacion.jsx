import '../styles/paginacion.css'

export default function Paginacion({
  paginacion,
  etiqueta = 'Paginación',
  pagina: paginaProp,
  total,
  totalPaginas,
  inicio,
  fin,
  onChange,
  mostrarRango = true,
}) {
  const pagina = paginacion?.pagina ?? paginaProp ?? 0
  const totalItems = paginacion?.total ?? total ?? 0
  const paginas = paginacion?.totalPaginas ?? totalPaginas ?? 0
  const desde = paginacion?.inicio ?? inicio ?? 0
  const hasta = paginacion?.fin ?? fin ?? 0
  const cambiar = paginacion?.cambiarPagina ?? onChange

  if (totalItems === 0) return null

  return (
    <div className="paginacion">
      {mostrarRango ? (
        <span className="paginacion__rango" role="status">
          Mostrando {desde}–{hasta} de {totalItems}
        </span>
      ) : (
        <span className="paginacion__rango" aria-hidden="true" />
      )}
      {paginas > 0 && (
        <nav className="paginacion__controles" aria-label={etiqueta}>
          <button type="button" disabled={pagina === 0} onClick={() => cambiar?.(pagina - 1)}>
            Anterior
          </button>
          <span>Página {pagina + 1} de {paginas}</span>
          <button type="button" disabled={pagina >= paginas - 1} onClick={() => cambiar?.(pagina + 1)}>
            Siguiente
          </button>
        </nav>
      )}
    </div>
  )
}
