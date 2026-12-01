export function parseRoute(hash = '') {
  const value = hash.replace(/^#/, '')
  const [path, query = ''] = value.split('?')
  const known = new Set(['/login', '/registro', '/verificar-correo', '/activar-cuenta', '/recuperar'])
  const route = known.has(path) || isDashboardRoute(path) ? path : '/login'
  const params = new URLSearchParams(query)
  const tokens = params.getAll('token')
  const tokenRoutes = new Set(['/activar-cuenta', '/recuperar'])
  return { path: route, token: tokenRoutes.has(route) && tokens.length === 1 && /^[0-9a-f]{64}$/.test(tokens[0]) ? tokens[0] : null }
}
export function isDashboardRoute(path = '') { return path === '/dashboard' || path.startsWith('/dashboard/') }
