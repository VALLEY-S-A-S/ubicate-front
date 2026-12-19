import { apiRequest } from '../../../shared/api/client.js'

const BASE = '/api/historial'

function consulta(filtros = {}) {
  const params = new URLSearchParams()
  for (const [clave, valor] of Object.entries(filtros)) {
    if (valor !== '' && valor != null) params.set(clave, String(valor))
  }
  const texto = params.toString()
  return texto ? `?${texto}` : ''
}

export function resumenReservas(filtros, token, signal) {
  return apiRequest(`${BASE}/reservas${consulta(filtros)}`, { token, signal })
}

export function resumenReportes(filtros, token, signal) {
  return apiRequest(`${BASE}/reportes${consulta(filtros)}`, { token, signal })
}

export function exportarReservas(filtros, alcance, token) {
  return apiRequest(`${BASE}/reservas/export${consulta({ ...filtros, alcance })}`, { token, responseType: 'blob' })
}

export function exportarReportes(filtros, alcance, token) {
  return apiRequest(`${BASE}/reportes/export${consulta({ ...filtros, alcance })}`, { token, responseType: 'blob' })
}

// Descarga un blob generado por el backend sin salir de la página.
export function descargarArchivo(blob, nombre) {
  const url = URL.createObjectURL(blob)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = nombre
  enlace.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
