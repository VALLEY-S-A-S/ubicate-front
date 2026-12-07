import { useRef, useState } from 'react'
import {
  descargarPlantilla,
  importAplicar,
  importPreview,
  validarArchivoUnidades,
} from '../services/inventarioApi'

function formatoTamano(bytes) {
  if (!Number.isFinite(bytes)) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function conteo(lista) {
  return Array.isArray(lista) ? lista.length : 0
}

export default function ImportarUnidades({ token, onLogout, onApplied }) {
  const [archivo, setArchivo] = useState(null)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(null)
  const [resultado, setResultado] = useState(null)
  const [arrastrando, setArrastrando] = useState(false)

  const inputRef = useRef(null)

  function aceptarArchivo(siguiente) {
    const invalido = validarArchivoUnidades(siguiente)
    if (invalido) {
      setArchivo(null)
      setPreview(null)
      setResultado(null)
      setError(invalido)
      return
    }
    setArchivo(siguiente)
    setPreview(null)
    setResultado(null)
    setError('')
  }

  function cambiarArchivo(event) {
    aceptarArchivo(event.target.files?.[0] ?? null)
  }

  function quitarArchivo() {
    setArchivo(null)
    setPreview(null)
    setResultado(null)
    setError('')
    if (inputRef.current) inputRef.current.value = ''
  }

  function reiniciar() {
    quitarArchivo()
    setArrastrando(false)
  }

  function soltar(event) {
    event.preventDefault()
    setArrastrando(false)
    if (busy) return
    const siguiente = event.dataTransfer?.files?.[0]
    if (siguiente) aceptarArchivo(siguiente)
  }

  async function descargar() {
    if (busy) return
    setBusy('plantilla')
    setError('')
    try {
      const blob = await descargarPlantilla(token)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'plantilla-unidades.xlsx'
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (err) {
      if (err.status === 401) {
        onLogout?.()
        return
      }
      setError(err.message || 'No se pudo descargar la plantilla.')
    } finally {
      setBusy('')
    }
  }

  async function analizar(event) {
    event.preventDefault()
    const invalido = validarArchivoUnidades(archivo)
    if (invalido) {
      setError(invalido)
      return
    }
    setBusy('preview')
    setError('')
    setResultado(null)
    try {
      const data = await importPreview(archivo, token)
      setPreview(data ?? {})
    } catch (err) {
      if (err.status === 401) {
        onLogout?.()
        return
      }
      setError(err.message || 'No se pudo revisar el archivo.')
    } finally {
      setBusy('')
    }
  }

  async function confirmar() {
    if (!preview || busy) return
    const actualizaciones = conteo(preview.aActualizar)
    if (actualizaciones > 0) {
      const seguro = window.confirm(
        `Existen ${actualizaciones} conflicto${actualizaciones === 1 ? '' : 's'} de actualización. `
        + 'Se cambiará el tipo y/o el espacio de esas unidades. ¿Deseas continuar?',
      )
      if (!seguro) return
    }
    setBusy('aplicar')
    setError('')
    try {
      const data = await importAplicar(archivo, token)
      setResultado(data ?? {})
      onApplied?.()
    } catch (err) {
      if (err.status === 401) {
        onLogout?.()
        return
      }
      setError(err.message || 'No se pudo aplicar la importación.')
    } finally {
      setBusy('')
    }
  }

  const aCrear = preview?.aCrear ?? []
  const aActualizar = preview?.aActualizar ?? []
  const erroresPreview = preview?.errores ?? []
  const sinCambios = preview?.sinCambios ?? 0
  const hayCambios = aCrear.length > 0 || aActualizar.length > 0
  const puedeConfirmar = Boolean(preview) && hayCambios && erroresPreview.length === 0 && !busy
  const erroresResultado = resultado?.errores ?? []

  return (
    <section className="catalogo-panel inventario-import-page" aria-labelledby="importar-unidades-titulo">
      <div className="inventario-import__intro">
        <div>
          <h3 id="importar-unidades-titulo">Importar unidades</h3>
          <p className="inventario-import__ayuda">
            Crea, actualiza o da de baja unidades en <strong>cualquier espacio</strong> desde un Excel. El
            cruce se hace por <strong>código</strong>: las nuevas se crean y las existentes se actualizan si
            cambia su tipo, espacio o estado. Columnas: <strong>CODIGO, CATEGORIA, ELEMENTO, ESPACIO</strong>
            {' '}y, opcionales, <strong>ESTADO</strong> (ACTIVO/INACTIVO) y <strong>NOTAS</strong>. Para una
            baja (INACTIVO) la columna NOTAS es obligatoria con el motivo. La categoría y el elemento deben
            existir en el catálogo. Máximo 5 MiB.
          </p>
        </div>
        <button
          type="button"
          className="inventario__boton inventario__boton--secundario"
          onClick={descargar}
          disabled={Boolean(busy)}
        >
          {busy === 'plantilla' ? 'Descargando…' : 'Descargar plantilla'}
        </button>
      </div>

      {error && (
        <p className="espacios-inline-error" role="alert">
          {error}
        </p>
      )}

      {resultado ? (
        <section className="inventario-import__resultado" aria-labelledby="resultado-importacion">
          <h4 id="resultado-importacion">Resumen de la importación</h4>
          {erroresResultado.length > 0 ? (
            <div className="inventario-import__alerta inventario-import__alerta--error" role="alert">
              <strong>No se guardó ningún cambio</strong>
              <p>La importación es atómica: corrige los errores del archivo y vuelve a intentarlo.</p>
            </div>
          ) : (
            <div className="inventario-import__resumen">
              <div className="inventario-import__conteo">
                <span>Creadas</span>
                <strong>{resultado.creadas ?? 0}</strong>
              </div>
              <div className="inventario-import__conteo">
                <span>Actualizadas</span>
                <strong>{resultado.actualizadas ?? 0}</strong>
              </div>
              <div className="inventario-import__conteo">
                <span>Errores</span>
                <strong>{erroresResultado.length}</strong>
              </div>
            </div>
          )}

          {erroresResultado.length > 0 && (
            <ul className="inventario-import__lista inventario-import__lista--errores">
              {erroresResultado.map((item) => (
                <li key={`${item.fila}-${item.motivo}`}>
                  <strong>Fila {item.fila}:</strong> {item.motivo}
                </li>
              ))}
            </ul>
          )}

          <div className="inventario__modal-pie">
            <button type="button" className="espacios-action" onClick={reiniciar}>
              Importar otro archivo
            </button>
          </div>
        </section>
      ) : preview ? (
        <section className="inventario-import__preview" aria-labelledby="preview-importacion">
          <h4 id="preview-importacion">Vista previa del cruce</h4>
          <p className="inventario-import__archivo">
            <span>{archivo?.name}</span>
            {archivo && <small>{formatoTamano(archivo.size)}</small>}
          </p>

          <div className="inventario-import__resumen">
            <div className="inventario-import__conteo">
              <span>A crear</span>
              <strong>{aCrear.length}</strong>
            </div>
            <div className="inventario-import__conteo">
              <span>A actualizar</span>
              <strong>{aActualizar.length}</strong>
            </div>
            <div className="inventario-import__conteo">
              <span>Sin cambios</span>
              <strong>{sinCambios}</strong>
            </div>
            <div className="inventario-import__conteo inventario-import__conteo--error">
              <span>Errores</span>
              <strong>{erroresPreview.length}</strong>
            </div>
          </div>

          {aActualizar.length > 0 && (
            <div className="inventario-import__alerta" role="alert">
              <strong>Existen conflictos de actualización</strong>
              <p>
                Estas unidades ya existen con otro tipo de elemento u otro espacio. Al confirmar se
                reemplazarán sus datos.
              </p>
            </div>
          )}
          {erroresPreview.length > 0 && (
            <div className="inventario-import__alerta inventario-import__alerta--error" role="alert">
              <strong>El archivo tiene filas con errores</strong>
              <p>Corrige el Excel y vuelve a analizarlo; por ahora no se puede aplicar.</p>
            </div>
          )}
          {!hayCambios && erroresPreview.length === 0 && (
            <div className="inventario-import__alerta">
              <strong>No hay cambios para aplicar</strong>
              <p>Todas las unidades del archivo ya están registradas tal cual.</p>
            </div>
          )}

          {aCrear.length > 0 && (
            <div className="inventario-import__bloque">
              <h5>A crear ({aCrear.length})</h5>
              <ul className="inventario-import__lista">
                {aCrear.map((item) => (
                  <li key={item.codigo}>
                    <strong>{item.codigo}</strong> · {item.elemento} · {item.espacio}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {aActualizar.length > 0 && (
            <div className="inventario-import__bloque">
              <h5>A actualizar ({aActualizar.length})</h5>
              <ul className="inventario-import__lista">
                {aActualizar.map((item) => (
                  <li key={item.codigo} className="inventario-import__conflicto">
                    <strong>{item.codigo}</strong>
                    <span className="inventario-import__cambio">
                      {item.antes?.elemento} <em>({item.antes?.espacio})</em>
                      {item.antes?.activo === false ? ' · inactiva' : ''}
                      <span className="inventario-import__flecha" aria-hidden="true">→</span>
                      {item.despues?.elemento} <em>({item.despues?.espacio})</em>
                      {item.despues?.activo === false ? ' · inactiva' : ''}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {erroresPreview.length > 0 && (
            <div className="inventario-import__bloque">
              <h5>Errores ({erroresPreview.length})</h5>
              <ul className="inventario-import__lista inventario-import__lista--errores">
                {erroresPreview.map((item) => (
                  <li key={`${item.fila}-${item.motivo}`}>
                    <strong>Fila {item.fila}:</strong> {item.motivo}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="inventario__modal-pie">
            <button type="button" className="espacios-action" onClick={reiniciar} disabled={Boolean(busy)}>
              Elegir otro archivo
            </button>
            <button
              type="button"
              className="inventario__boton inventario__boton--primario"
              onClick={confirmar}
              disabled={!puedeConfirmar}
            >
              {busy === 'aplicar' ? 'Aplicando…' : 'Confirmar importación'}
            </button>
          </div>
        </section>
      ) : (
        <section className="inventario-import" aria-labelledby="archivo-importacion">
          <form onSubmit={analizar} noValidate>
            <div
              className={`inventario-import__drop${arrastrando ? ' inventario-import__drop--activo' : ''}`}
              onDragOver={(event) => {
                event.preventDefault()
                if (!busy) setArrastrando(true)
              }}
              onDragLeave={() => setArrastrando(false)}
              onDrop={soltar}
            >
              <input
                ref={inputRef}
                id="inventario-archivo"
                type="file"
                accept=".xlsx"
                onChange={cambiarArchivo}
                disabled={Boolean(busy)}
              />
              <label htmlFor="inventario-archivo">
                <strong>{archivo ? archivo.name : 'Selecciona un archivo .xlsx'}</strong>
                <span>
                  {archivo
                    ? `${formatoTamano(archivo.size)} · listo para analizar`
                    : 'Arrástralo aquí o haz clic para buscarlo (máximo 5 MiB).'}
                </span>
              </label>
              {archivo && (
                <button type="button" className="inventario__link" onClick={quitarArchivo} disabled={Boolean(busy)}>
                  Quitar archivo
                </button>
              )}
            </div>

            <div className="inventario-import__acciones">
              <button
                type="submit"
                className="inventario__boton inventario__boton--primario"
                disabled={!archivo || Boolean(busy)}
              >
                {busy === 'preview' ? 'Analizando…' : 'Analizar archivo'}
              </button>
            </div>
          </form>
        </section>
      )}
    </section>
  )
}
