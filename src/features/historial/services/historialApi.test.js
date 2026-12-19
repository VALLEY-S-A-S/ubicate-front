import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { exportarReportes, exportarReservas, resumenReportes, resumenReservas } from './historialApi.js'

const originalFetch = globalThis.fetch
afterEach(() => { globalThis.fetch = originalFetch })

test('consulta reservas y reportes omitiendo filtros vacíos', async () => {
  const llamadas = []
  globalThis.fetch = async (url, options) => {
    llamadas.push({ url, options })
    return Response.json({ total: 1 })
  }
  await resumenReservas({ desde: '2026-01-01', hasta: '2026-01-31', espacioId: '', estado: '' }, 'jwt')
  await resumenReportes({ espacioId: 7, estado: 'PENDIENTE' }, 'jwt')
  assert.equal(llamadas[0].url.endsWith('/api/historial/reservas?desde=2026-01-01&hasta=2026-01-31'), true)
  assert.equal(llamadas[1].url.endsWith('/api/historial/reportes?espacioId=7&estado=PENDIENTE'), true)
  for (const llamada of llamadas) assert.equal(llamada.options.headers.Authorization, 'Bearer jwt')
})

test('las exportaciones respetan filtros y alcance y piden el blob', async () => {
  const llamadas = []
  globalThis.fetch = async (url, options) => {
    llamadas.push({ url, options })
    return new Response(new Blob(['excel']), { status: 200 })
  }
  const reservas = await exportarReservas({ estado: 'CANCELADA' }, 'RESUMEN', 'jwt')
  const reportes = await exportarReportes({}, 'TODO', 'jwt')
  assert.ok(reservas instanceof Blob)
  assert.ok(reportes instanceof Blob)
  assert.equal(llamadas[0].url.endsWith('/api/historial/reservas/export?estado=CANCELADA&alcance=RESUMEN'), true)
  assert.equal(llamadas[1].url.endsWith('/api/historial/reportes/export?alcance=TODO'), true)
  for (const llamada of llamadas) assert.equal(llamada.options.headers.Accept, '*/*')
})
