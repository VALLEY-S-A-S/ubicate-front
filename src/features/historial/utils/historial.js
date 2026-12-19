// Utilidades del historial: etiquetas, porcentajes y series continuas.
export const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

export const PALETA = ['#2563eb', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444',
  '#8b5cf6', '#ec4899', '#14b8a6', '#64748b', '#84cc16']

export function etiquetaMes(mes) {
  const [anio, numero] = String(mes ?? '').split('-')
  const indice = Number(numero) - 1
  if (!anio || !MESES_CORTOS[indice]) return String(mes ?? '')
  return `${MESES_CORTOS[indice]} ${anio}`
}

// 'YYYY-MM' → rango inclusivo de fechas ISO para los filtros del backend.
export function rangoDelMes(mes) {
  if (!/^\d{4}-\d{2}$/.test(mes ?? '')) return {}
  const [anio, numero] = mes.split('-').map(Number)
  if (numero < 1 || numero > 12) return {}
  const ultimoDia = new Date(anio, numero, 0).getDate()
  return { desde: `${mes}-01`, hasta: `${mes}-${String(ultimoDia).padStart(2, '0')}` }
}

export function formatearNumero(valor) {
  return (Number(valor) || 0).toLocaleString('es-CO')
}

// Fecha ISO en horario local (evita el desfase UTC de toISOString).
export function fechaLocal(fecha) {
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}

// Rangos rápidos del historial; 'hoy' es inyectable para las pruebas.
export function rangoPreset(clave, hoy = new Date()) {
  const anio = hoy.getFullYear()
  const mes = String(hoy.getMonth() + 1).padStart(2, '0')
  switch (clave) {
    case 'este-mes': return { desde: `${anio}-${mes}-01`, hasta: fechaLocal(hoy) }
    case 'este-anio': return { desde: `${anio}-01-01`, hasta: fechaLocal(hoy) }
    case 'anio-anterior': return { desde: `${anio - 1}-01-01`, hasta: `${anio - 1}-12-31` }
    case 'ultimos-12': {
      const desde = new Date(hoy)
      desde.setFullYear(anio - 1)
      return { desde: fechaLocal(desde), hasta: fechaLocal(hoy) }
    }
    default: return { desde: '', hasta: '' }
  }
}

export function formatearHoras(horas) {
  const numero = Number(horas) || 0
  return `${numero.toLocaleString('es-CO', { maximumFractionDigits: 1 })} h`
}

export function porcentaje(valor, total) {
  const denominador = Number(total) || 0
  if (denominador <= 0) return 0
  return Math.round(((Number(valor) || 0) / denominador) * 100)
}

// Rellena con cero los meses sin datos para que la línea de evolución no
// una saltos entre meses no consecutivos.
export function completarSerieMensual(puntos = []) {
  const ordenados = [...puntos].sort((a, b) => String(a.mes).localeCompare(String(b.mes)))
  if (!ordenados.length) return []
  const totales = new Map(ordenados.map((p) => [p.mes, Number(p.total) || 0]))
  const [anioInicio, mesInicio] = ordenados[0].mes.split('-').map(Number)
  const [anioFin, mesFin] = ordenados[ordenados.length - 1].mes.split('-').map(Number)
  const serie = []
  let anio = anioInicio
  let mes = mesInicio
  while (anio < anioFin || (anio === anioFin && mes <= mesFin)) {
    const clave = `${anio}-${String(mes).padStart(2, '0')}`
    serie.push({ mes: clave, total: totales.get(clave) ?? 0 })
    mes += 1
    if (mes > 12) { mes = 1; anio += 1 }
  }
  return serie
}
