import '../styles/paginacion.css'

export default function Paginacion({ paginacion, etiqueta }) {
  const { pagina, total, totalPaginas, inicio, fin, cambiarPagina } = paginacion
  if (total === 0) return null

  return (
    <div className="paginacion">
      <span className="paginacion__rango" role="status">
        Mostrando {inicio}–{fin} de {total}
      </span>
      {totalPaginas > 1 && (
        <nav className="paginacion__controles" aria-label={etiqueta}>
          <button type="button" disabled={pagina === 0} onClick={() => cambiarPagina(pagina - 1)}>
            Anterior
          </button>
          <span>Página {pagina + 1} de {totalPaginas}</span>
          <button type="button" disabled={pagina === totalPaginas - 1} onClick={() => cambiarPagina(pagina + 1)}>
            Siguiente
          </button>
        </nav>
      )}
    </div>
  )
}
