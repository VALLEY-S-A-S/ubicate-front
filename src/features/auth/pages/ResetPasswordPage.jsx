import { useEffect, useMemo, useState } from 'react'

export default function ResetPasswordPage({ token }) {
  const [copiado, setCopiado] = useState(false)
  const enlaceApp = useMemo(
    () => (token ? `ubicate://recuperar?token=${encodeURIComponent(token)}` : ''),
    [token]
  )

  useEffect(() => {
    if (!token) return undefined
    const timer = window.setTimeout(() => {
      window.location.href = enlaceApp
    }, 800)
    return () => window.clearTimeout(timer)
  }, [token, enlaceApp])

  const copiar = async () => {
    if (!token) return
    try {
      await navigator.clipboard.writeText(token)
      setCopiado(true)
      window.setTimeout(() => setCopiado(false), 2200)
    } catch {
      setCopiado(false)
    }
  }

  if (!token) {
    return (
      <main className="session-screen">
        <section className="session-card">
          <h1>Enlace no válido</h1>
          <p>El enlace de recuperación está incompleto o expiró. Solicita uno nuevo desde la aplicación móvil.</p>
          <a className="registration-link" href="#/login">Ir al inicio de sesión</a>
        </section>
      </main>
    )
  }

  return (
    <main className="session-screen">
      <section className="session-card">
        <h1>Abriendo Ubícate…</h1>
        <p>Estamos intentando abrir la aplicación móvil para que restablezcas tu contraseña.</p>
        <p>Si no se abre automáticamente, usa el botón:</p>
        <p>
          <a className="registration-link" href={enlaceApp}>Abrir la aplicación</a>
        </p>
        <p>También puedes copiar el código y abrirlo manualmente desde la app:</p>
        <button type="button" onClick={copiar}>
          {copiado ? 'Código copiado' : 'Copiar código'}
        </button>
        <p className="session-warning">El enlace vence en 30 minutos y solo puede usarse una vez.</p>
        <a className="registration-link" href="#/login">Volver al inicio de sesión</a>
      </section>
    </main>
  )
}
