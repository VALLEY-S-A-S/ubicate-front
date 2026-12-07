import { useCallback, useState } from 'react'
import { paginar } from '../utils/paginacion.js'

export function usePaginacion(elementos, claveReinicio) {
  const [estado, setEstado] = useState({ clave: claveReinicio, pagina: 0 })
  const datos = paginar(elementos ?? [], estado.clave === claveReinicio ? estado.pagina : 0)

  // Sin datos durante una consulta, conservar la página para cuando termine.
  // Una clave nueva o una reducción real se ajusta antes de pintar sus filas.
  if (estado.clave !== claveReinicio || (elementos != null && estado.pagina !== datos.pagina)) {
    setEstado({ clave: claveReinicio, pagina: datos.pagina })
  }

  const reiniciar = useCallback(() => {
    setEstado(actual => ({ ...actual, pagina: 0 }))
  }, [])

  function cambiarPagina(pagina) {
    setEstado({ clave: claveReinicio, pagina })
  }

  return { ...datos, cambiarPagina, reiniciar }
}
