import fs from 'node:fs'
import path from 'node:path'
import { Readable } from 'node:stream'
import { pathToFileURL } from 'node:url'
import express from 'express'
import type { ViteDevServer } from 'vite'
import { checkAuth } from '../../server/auth'
import type { UserDTO } from '../src/api/Schemas/user.schema'

type RenderedData = {
  markup: string
  state: string
  antdStyleTags: string
}

type RenderResult =
  | { redirect: string; statusCode: number }
  | (RenderedData & { statusCode: number })

type RenderModule = {
  renderPage: (request: Request, user?: UserDTO) => Promise<RenderResult>
  renderErrorPage: (
    error: unknown
  ) => Promise<RenderedData & { statusCode: number }>
}

const isProd = process.env.NODE_ENV === 'production'
const PORT = Number(
  process.env.SSR_PORT ?? process.env.PORT ?? process.env.CLIENT_PORT ?? 3000
)

function resolveClientRoot(): string {
  // Работает и при запуске из packages/server (dev), и из packages/server/dist/server (prod)
  const fromCwd = path.resolve(process.cwd(), '../client')
  if (fs.existsSync(fromCwd)) {
    return fromCwd
  }
  return path.resolve(process.cwd(), 'packages/client')
}

function createFetchRequest(req: express.Request): Request {
  const origin = `${req.protocol}://${req.get('host') ?? `localhost:${PORT}`}`
  const url = new URL(req.originalUrl, origin)

  const headers = new Headers()
  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) {
      for (const v of value) headers.append(key, v)
    } else if (typeof value === 'string') {
      headers.set(key, value)
    }
  }

  const init: RequestInit & { duplex?: 'half' } = {
    method: req.method,
    headers,
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    init.body = Readable.toWeb(req) as ReadableStream
    init.duplex = 'half'
  }

  return new Request(url.href, init)
}

function injectSsrData(template: string, data: RenderedData): string {
  return template
    .replace('<!--antd-styles-->', () => data.antdStyleTags)
    .replace('<!--ssr-outlet-->', () => data.markup)
    .replace(
      '<!--initial-state-->',
      () => `<script>window.__INITIAL_STATE__ = ${data.state}</script>`
    )
}

async function startServer() {
  const app = express()
  let vite: ViteDevServer | undefined

  // Так как сервер запущен из /app/server/index.js (или packages/client/server),
  // корень клиента — это директория на уровень выше (__dirname, '..') или process.cwd():
  const clientRoot = process.cwd()
  const clientDist = path.resolve(clientRoot, 'dist/client')
  const devTemplatePath = path.resolve(clientRoot, 'index.html')
  const prodTemplatePath = path.resolve(clientDist, 'index.html')
  const ssrEntrySrc = path.resolve(clientRoot, 'src/entry-server.tsx')
  const ssrEntryDist = path.resolve(clientRoot, 'dist/ssr/entry-server.js')

  let prodTemplate = ''
  let prodRender: RenderModule | null = null

  const dynamicImport = new Function(
    'specifier',
    'return import(specifier)'
  ) as (specifier: string) => Promise<unknown>

  if (!isProd) {
    const { createServer } = (await dynamicImport(
      'vite'
    )) as typeof import('vite')

    vite = await createServer({
      root: clientRoot,
      configFile: path.join(clientRoot, 'vite.config.ts'),
      server: { middlewareMode: true },
      appType: 'custom',
    })
    app.use(vite.middlewares)
  } else {
    app.use(express.static(clientDist, { index: false }))
    prodTemplate = fs.readFileSync(prodTemplatePath, 'utf-8')
    prodRender = (await dynamicImport(
      pathToFileURL(ssrEntryDist).href
    )) as RenderModule
  }

  app.use(checkAuth)
  app.use(async (req, res) => {
    if (isProd && path.extname(req.path) !== '') {
      return res.status(404).end()
    }

    const viteServer = vite

    try {
      const request = createFetchRequest(req)

      let template = prodTemplate
      let entry = prodRender

      if (viteServer) {
        const rawTemplate = fs.readFileSync(devTemplatePath, 'utf-8')
        template = await viteServer.transformIndexHtml(
          req.originalUrl,
          rawTemplate
        )
        entry = (await viteServer.ssrLoadModule(ssrEntrySrc)) as RenderModule
      }

      if (!entry) {
        throw new Error('SSR entry module is not loaded')
      }

      const result = await entry.renderPage(request, res.locals.user)

      if ('redirect' in result) {
        return res.redirect(result.statusCode, result.redirect)
      }

      const html = injectSsrData(template, result)

      return res
        .status(result.statusCode)
        .set({ 'Content-Type': 'text/html' })
        .send(html)
    } catch (error) {
      if (viteServer && error instanceof Error) {
        viteServer.ssrFixStacktrace(error)
      }
      console.error('SSR error:', error)

      try {
        let template = prodTemplate
        let entry = prodRender

        if (viteServer) {
          const rawTemplate = fs.readFileSync(devTemplatePath, 'utf-8')
          template = await viteServer.transformIndexHtml(
            req.originalUrl,
            rawTemplate
          )
          entry = (await viteServer.ssrLoadModule(ssrEntrySrc)) as RenderModule
        }

        if (entry) {
          const errorData = await entry.renderErrorPage(error)
          const html = injectSsrData(template, errorData)

          return res.status(500).set({ 'Content-Type': 'text/html' }).send(html)
        }
      } catch {
        // Fallback на простой текст, если упал даже рендер страницы ошибки
      }

      return res.status(500).send('Internal Server Error')
    }
  })

  app.listen(PORT, () => {
    console.log(
      `Server is running at http://localhost:${PORT} (${isProd ? 'prod' : 'dev'})`
    )
  })
}

startServer()
