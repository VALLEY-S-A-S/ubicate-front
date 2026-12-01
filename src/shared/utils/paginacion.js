export const REGISTROS_POR_PAGINA = 20

export function paginar(elementos, pagina = 0) {
  const total = elementos.length
  const totalPaginas = Math.ceil(total / REGISTROS_POR_PAGINA)
  const paginaActual = Math.max(0, Math.min(pagina, totalPaginas - 1))
  const desde = paginaActual * REGISTROS_POR_PAGINA

  return {
    elementos: elementos.slice(desde, desde + REGISTROS_POR_PAGINA),
    pagina: paginaActual,
    total,
    totalPaginas,
    inicio: total === 0 ? 0 : desde + 1,
    fin: Math.min(desde + REGISTROS_POR_PAGINA, total),
  }
}
