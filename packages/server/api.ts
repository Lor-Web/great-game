import { Readable } from 'node:stream'
import { type RequestHandler, Router } from 'express'
import { API_TIMEOUT_MS } from '../client/src/api/config'
import { apiUrl, checkAuth, sessionCookie } from './auth'

const proxyApi: RequestHandler = async (req, res) => {
  const headers = new Headers()
  const cookie = sessionCookie(req)
  if (cookie) headers.set('cookie', cookie)
  const contentType = req.get('content-type')
  if (contentType) headers.set('content-type', contentType)

  try {
    const init: RequestInit & { duplex?: 'half' } = {
      method: req.method,
      headers,
      redirect: 'error',
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      init.body = Readable.toWeb(req) as ReadableStream
      init.duplex = 'half'
    }
    const response = await fetch(apiUrl() + req.url, init)
    // Cookie должны приходить на SSR-страницы того же хоста, что и API.
    for (const value of response.headers.getSetCookie()) {
      if (/^(authCookie|uuid)=/.test(value)) {
        res.append(
          'Set-Cookie',
          value.replace(/;\s*(domain|path|samesite)=[^;]*/gi, '') +
            '; Path=/; SameSite=Lax'
        )
      }
    }
    res.status(response.status)
    res.set(
      'Content-Type',
      response.headers.get('content-type') ?? 'application/octet-stream'
    )
    res.set('Content-Security-Policy', "default-src 'none'; sandbox")
    if (!response.body) {
      res.end()
      return
    }
    Readable.fromWeb(response.body as import('node:stream/web').ReadableStream)
      .on('error', () => res.destroy())
      .pipe(res)
  } catch {
    res.status(502).json({ reason: 'API недоступен' })
  }
}

export const apiRouter = Router()
apiRouter.use(checkAuth)
apiRouter.get('/v2/auth/user', (_req, res) => res.json(res.locals.user))
apiRouter.use('/v2', proxyApi)
apiRouter.use((_req, res) => res.sendStatus(404))
