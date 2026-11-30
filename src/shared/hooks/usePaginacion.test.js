import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement, useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { usePaginacion } from './usePaginacion.js'

// Los cambios durante el render permiten recorrer estados del hook sin un DOM.
function comprobarSecuencia(pasos) {
  function Secuencia() {
    const [indice, setIndice] = useState(0)
    const paso = pasos[indice]
    const paginacion = usePaginacion(paso.elementos, paso.clave)
    assert.equal(paginacion.pagina, paso.pagina, `Paso ${indice}`)
    if (indice < pasos.length - 1) {
      if (paso.irA !== undefined) paginacion.cambiarPagina(paso.irA)
      if (paso.reiniciar) paginacion.reiniciar()
      setIndice(indice + 1)
    }
    return createElement('span', null, paginacion.pagina)
  }
  renderToStaticMarkup(createElement(Secuencia))
}

test('conserva la página con datos actualizados y durante una consulta sin datos', () => {
  const elementos = Array.from({ length: 41 }, (_, i) => i)
  comprobarSecuencia([
    { elementos, clave: 'lote-1', pagina: 0, irA: 2 },
    { elementos: [...elementos], clave: 'lote-1', pagina: 2 },
    { elementos: undefined, clave: 'lote-1', pagina: 0 },
    { elementos, clave: 'lote-1', pagina: 2 },
    { elementos: elementos.slice(0, 21), clave: 'lote-1', pagina: 1 },
    { elementos, clave: 'lote-1', pagina: 1 },
    { elementos: [], clave: 'lote-1', pagina: 0 },
    { elementos, clave: 'lote-1', pagina: 0 },
  ])
})

test('cambiar de lote o consultar de nuevo el mismo lote reinicia la página', () => {
  const elementos = Array.from({ length: 41 }, (_, i) => i)
  comprobarSecuencia([
    { elementos, clave: 'lote-1', pagina: 0, irA: 2 },
    { elementos, clave: 'lote-1', pagina: 2 },
    { elementos: undefined, clave: 'lote-2', pagina: 0 },
    { elementos, clave: 'lote-2', pagina: 0, irA: 1 },
    { elementos, clave: 'lote-2', pagina: 1, reiniciar: true },
    { elementos: undefined, clave: 'lote-2', pagina: 0 },
    { elementos, clave: 'lote-2', pagina: 0 },
  ])
})

test('una nueva colección de errores de igual longitud comienza en la primera página', () => {
  const errores = Array.from({ length: 41 }, (_, i) => ({ fila: i + 2, mensaje: 'Error' }))
  const nuevosErrores = errores.map(error => ({ ...error, mensaje: 'Otro error' }))
  comprobarSecuencia([
    { elementos: errores, clave: errores, pagina: 0, irA: 1 },
    { elementos: errores, clave: errores, pagina: 1 },
    { elementos: nuevosErrores, clave: nuevosErrores, pagina: 0 },
  ])
})
