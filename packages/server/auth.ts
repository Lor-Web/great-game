import type { Request, RequestHandler } from 'express'
import { UserDTOSchema } from '../client/src/api/Schemas/user.schema'
import {
  LOGIN_PAGE_PATH,
  REGISTER_PAGE_PATH,
  SERVER_ERROR_PAGE_PATH,
  YANDEX_OAUTH_CALLBACK_PATH,
} from '../client/src/shared/constants/routes.constant'

const publicRoutes = new Set([
  `GET ${LOGIN_PAGE_PATH}`,
  `GET ${REGISTER_PAGE_PATH}`,
  `GET ${SERVER_ERROR_PAGE_PATH}`,
  `GET ${YANDEX_OAUTH_CALLBACK_PATH}`,
  'POST /api/v2/auth/signin',
  'POST /api/v2/auth/signup',
  'GET /api/v2/oauth/yandex/service-id',
  'POST /api/v2/oauth/yandex',
])

export function apiUrl() {
  return (
    process.env.API_URL ||
    process.env.VITE_API_URL ||
    'https://ya-praktikum.tech/api/v2'
  ).replace(/\/+$/, '')
}

export function sessionCookie(req: Request) {
  return (
    req.headers.cookie
      ?.split(/;\s*/)
      .filter(cookie => /^(authCookie|uuid)=/.test(cookie))
      .join('; ') ?? ''
  )
}

export const checkAuth: RequestHandler = async (req, res, next) => {
  res.set('Cache-Control', 'no-store')
  const method = req.method === 'HEAD' ? 'GET' : req.method
  const path = req.originalUrl.split('?')[0].replace(/\/+$/, '') || '/'
  if (publicRoutes.has(`${method} ${path}`)) {
    next()
    return
  }

  const isApi = /^\/api(\/|$)/i.test(path)
  function unauthorized() {
    if (isApi || method !== 'GET') {
      res.status(401).json({ reason: 'Unauthorized' })
    } else {
      res.redirect(LOGIN_PAGE_PATH)
    }
  }

  const cookie = sessionCookie(req)
  if (!cookie) return unauthorized()

  try {
    const response = await fetch(`${apiUrl()}/auth/user`, {
      headers: { cookie },
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    })
    if (response.status === 401 || response.status === 403)
      return unauthorized()
    if (!response.ok) throw new Error('Auth service unavailable')

    const user = UserDTOSchema.parse(await response.json())
    res.locals.user = user
  } catch {
    res.status(503).json({ reason: 'Не удалось проверить авторизацию' })
    return
  }
  next()
}
