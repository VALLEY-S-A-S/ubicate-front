import { apiRequest } from '../../../shared/api/client'

const BASE = '/api/periodos-academicos'

export function listarPeriodos(token) {
  return apiRequest(BASE, { token })
}

export function crearPeriodo(body, token) {
  return apiRequest(BASE, { method: 'POST', body, token })
}

export function editarPeriodo(id, body, token) {
  return apiRequest(`${BASE}/${id}`, { method: 'PUT', body, token })
}

export function activarPeriodo(id, token) {
  return apiRequest(`${BASE}/${id}/activar`, { method: 'PATCH', token })
}

export function eliminarPeriodo(id, token) {
  return apiRequest(`${BASE}/${id}`, { method: 'DELETE', token })
}
