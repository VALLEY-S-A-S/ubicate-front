import assert from 'node:assert/strict'
import { test } from 'node:test'
import { paginar } from './paginacion.js'

test('los listados vacíos y de hasta veinte registros no generan páginas adicionales', () => {
  for (const total of [0, 1, 20]) {
    const elementos = Array.from({ length: total }, (_, i) => i + 1)
    const resultado = paginar(elementos)
    assert.deepEqual(resultado.elementos, elementos)
    assert.equal(resultado.total, total)
    assert.equal(resultado.totalPaginas, total === 0 ? 0 : 1)
    assert.equal(resultado.pagina, 0)
    assert.equal(resultado.inicio, total === 0 ? 0 : 1)
    assert.equal(resultado.fin, total)
  }
})

test('recorre todos los registros en orden sin repetirlos ni omitirlos', () => {
  for (const total of [21, 41, 1000, 10000]) {
    const elementos = Array.from({ length: total }, (_, i) => ({ fila: i + 2 }))
    const copia = [...elementos]
    const paginas = Array.from({ length: Math.ceil(total / 20) }, (_, pagina) => paginar(elementos, pagina))
    assert.deepEqual(paginas.flatMap(pagina => pagina.elementos), copia)
    assert.deepEqual(elementos, copia)
    for (const pagina of paginas) {
      assert.ok(pagina.elementos.length <= 20)
      assert.equal(pagina.elementos[0].fila, pagina.inicio + 1)
      assert.equal(pagina.elementos.at(-1).fila, pagina.fin + 1)
    }
    const ultima = paginas.at(-1)
    assert.equal(ultima.fin, total)
    assert.equal(ultima.elementos.length, total % 20 || 20)
  }
})

test('ajusta índices fuera de rango y una reducción de registros', () => {
  const elementos = Array.from({ length: 41 }, (_, i) => i)
  assert.equal(paginar(elementos, -1).pagina, 0)
  assert.equal(paginar(elementos, 99).pagina, 2)
  const reducida = paginar(elementos.slice(0, 21), 2)
  assert.equal(reducida.pagina, 1)
  assert.equal(reducida.inicio, 21)
  assert.equal(reducida.fin, 21)
  assert.deepEqual(reducida.elementos, [20])
  assert.equal(paginar([], 2).pagina, 0)
})
