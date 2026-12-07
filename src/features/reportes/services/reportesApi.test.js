import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { asignarUnidadReporte, completarReporte, listarUnidades, obtenerEvidencia } from './reportesApi.js'

const originalFetch = globalThis.fetch
afterEach(() => { globalThis.fetch = originalFetch })

test('completar reporte usa PATCH autenticado y sin cuerpo', async () => {
  globalThis.fetch = async (url, options) => {
    assert.ok(url.endsWith('/api/reportes/7/completar'))
    assert.equal(options.method, 'PATCH')
    assert.equal(options.headers.Authorization, 'Bearer jwt')
    assert.equal(options.body, undefined)
    return Response.json({ id: 7, estado: 'COMPLETADO' })
  }
  assert.deepEqual(await completarReporte(7, 'jwt'), { id: 7, estado: 'COMPLETADO' })
})

test('listar unidades del espacio usa GET autenticado', async () => {
  globalThis.fetch = async (url, options) => {
    assert.ok(url.endsWith('/api/espacios/12/unidades'))
    assert.equal(options.method, 'GET')
    assert.equal(options.headers.Authorization, 'Bearer jwt')
    return Response.json([{ unidadId: 5, codigo: 'SILLA-01' }])
  }

  assert.deepEqual(await listarUnidades(12, 'jwt'), [{ unidadId: 5, codigo: 'SILLA-01' }])
})

test('asignar unidad al reporte usa PATCH autenticado con el unidadId', async () => {
  globalThis.fetch = async (url, options) => {
    assert.ok(url.endsWith('/api/reportes/7/unidad'))
    assert.equal(options.method, 'PATCH')
    assert.equal(options.headers.Authorization, 'Bearer jwt')
    assert.equal(options.headers['Content-Type'], 'application/json')
    assert.deepEqual(JSON.parse(options.body), { unidadId: 5 })
    return Response.json({ id: 7, unidadId: 5, unidadCodigo: 'SILLA-01' })
  }

  assert.deepEqual(await asignarUnidadReporte(7, 5, 'jwt'), { id: 7, unidadId: 5, unidadCodigo: 'SILLA-01' })
})

test('quitar unidad del reporte envía unidadId nulo', async () => {
  globalThis.fetch = async (url, options) => {
    assert.ok(url.endsWith('/api/reportes/7/unidad'))
    assert.equal(options.method, 'PATCH')
    assert.deepEqual(JSON.parse(options.body), { unidadId: null })
    return Response.json({ id: 7, unidadId: null, unidadCodigo: null })
  }

  assert.deepEqual(await asignarUnidadReporte(7, null, 'jwt'), { id: 7, unidadId: null, unidadCodigo: null })
})

test('obtener evidencia descarga el blob autenticado del proxy', async () => {
  globalThis.fetch = async (url, options) => {
    assert.ok(url.endsWith('/api/reportes/7/evidencia'))
    assert.equal(options.headers.Authorization, 'Bearer jwt')
    assert.equal(options.headers.Accept, '*/*')
    return new Response(new Blob(['imagen'], { type: 'image/webp' }), {
      status: 200,
      headers: { 'Content-Type': 'image/webp' },
    })
  }

  const blob = await obtenerEvidencia(7, 'jwt')

  assert.equal(blob.type, 'image/webp')
  assert.equal(await blob.text(), 'imagen')
})
