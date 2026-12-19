import assert from 'node:assert/strict'
import { test } from 'node:test'
import { completarSerieMensual, etiquetaMes, formatearHoras, porcentaje, rangoDelMes, rangoPreset } from './historial.js'

test('etiqueta los meses y calcula el rango inclusivo', () => {
  assert.equal(etiquetaMes('2026-01'), 'ene 2026')
  assert.equal(etiquetaMes('2026-12'), 'dic 2026')
  assert.equal(etiquetaMes('sin-mes'), 'sin-mes')
  assert.deepEqual(rangoDelMes('2026-02'), { desde: '2026-02-01', hasta: '2026-02-28' })
  assert.deepEqual(rangoDelMes('2024-02'), { desde: '2024-02-01', hasta: '2024-02-29' })
  assert.deepEqual(rangoDelMes('2026-12'), { desde: '2026-12-01', hasta: '2026-12-31' })
  assert.deepEqual(rangoDelMes(''), {})
  assert.deepEqual(rangoDelMes('2026-13'), {})
})

test('completa con cero los meses sin datos y ordena la serie', () => {
  assert.deepEqual(completarSerieMensual([]), [])
  assert.deepEqual(
    completarSerieMensual([{ mes: '2026-03', total: 2 }, { mes: '2026-01', total: 5 }]),
    [
      { mes: '2026-01', total: 5 },
      { mes: '2026-02', total: 0 },
      { mes: '2026-03', total: 2 },
    ],
  )
  assert.deepEqual(
    completarSerieMensual([{ mes: '2025-12', total: 1 }, { mes: '2026-01', total: 4 }]),
    [{ mes: '2025-12', total: 1 }, { mes: '2026-01', total: 4 }],
  )
})

test('porcentajes seguros sin dividir por cero', () => {
  assert.equal(porcentaje(3, 4), 75)
  assert.equal(porcentaje(0, 0), 0)
  assert.equal(porcentaje(5, 0), 0)
  assert.equal(porcentaje(undefined, 10), 0)
})

test('formatea horas con un decimal máximo', () => {
  assert.equal(formatearHoras(12), '12 h')
  assert.equal(formatearHoras(12.46), '12,5 h')
  assert.equal(formatearHoras(null), '0 h')
})

test('calcula los rangos rápidos desde una fecha fija', () => {
  const hoy = new Date(2026, 11, 19) // 19 de diciembre de 2026, hora local
  assert.deepEqual(rangoPreset('este-mes', hoy), { desde: '2026-12-01', hasta: '2026-12-19' })
  assert.deepEqual(rangoPreset('este-anio', hoy), { desde: '2026-01-01', hasta: '2026-12-19' })
  assert.deepEqual(rangoPreset('anio-anterior', hoy), { desde: '2025-01-01', hasta: '2025-12-31' })
  assert.deepEqual(rangoPreset('ultimos-12', hoy), { desde: '2025-12-19', hasta: '2026-12-19' })
  assert.deepEqual(rangoPreset('', hoy), { desde: '', hasta: '' })
})
