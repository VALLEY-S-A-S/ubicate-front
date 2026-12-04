import { apiRequest } from '../../../shared/api/client'

export function buscarCatalogo(q, token) {
  const qs = q ? `?q=${encodeURIComponent(q)}` : ''
  return apiRequest(`/api/catalogo/elementos${qs}`, { token })
}

// Resumen por tipo de elemento: cada cantidad es el conteo de unidades.
export function listarInventario(espacioId, token) {
  return apiRequest(`/api/espacios/${espacioId}/inventario`, { token })
}

export function listarUnidades(espacioId, token) {
  return apiRequest(`/api/espacios/${espacioId}/unidades`, { token })
}

export function crearUnidad(espacioId, { codigo, elementoId }, token) {
  return apiRequest(`/api/espacios/${espacioId}/unidades`, {
    method: 'POST',
    body: { codigo, elementoId },
    token,
  })
}

export function editarUnidad(id, { codigo, elementoId, espacioId }, token) {
  return apiRequest(`/api/unidades/${id}`, {
    method: 'PUT',
    body: { codigo, elementoId, espacioId },
    token,
  })
}

export function cambiarEstadoUnidad(id, { activo, nota }, token) {
  return apiRequest(`/api/unidades/${id}/estado`, {
    method: 'PATCH',
    body: { activo, nota },
    token,
  })
}

export function listarTodasUnidades(token) {
  return apiRequest('/api/unidades', { token })
}

export function importPreview(archivo, token) {
  const body = new FormData()
  body.append('archivo', archivo)
  return apiRequest('/api/unidades/importar/preview', { method: 'POST', body, token })
}

export function importAplicar(archivo, token) {
  const body = new FormData()
  body.append('archivo', archivo)
  return apiRequest('/api/unidades/importar/aplicar', { method: 'POST', body, token })
}

export function descargarPlantilla(token) {
  return apiRequest('/api/unidades/plantilla', { token, responseType: 'blob' })
}

export function validarArchivoUnidades(archivo) {
  if (!archivo) return 'Selecciona un archivo Excel.'
  if (!/\.xlsx$/i.test(archivo.name)) return 'Solo se permiten archivos .xlsx.'
  if (!archivo.size) return 'El archivo está vacío.'
  if (archivo.size > 5 * 1024 * 1024) return 'El archivo supera 5 MiB.'
  return ''
}
