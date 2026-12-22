import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import express from 'express'
import { checkAuth } from '../../server/auth'
import type { UserDTO } from '../src/api/Schemas/user.schema'

type RenderedPage = {
  markup: string
  state: string
  antdStyleTags: string
  statusCode: number
}

type RenderModule = {
  renderPage: (
    request: Request,
    user?: UserDTO
  ) => Promise<RenderedPage | { statusCode: number; redirect: string }>
  renderErrorPage: (error: unknown) => Promise<RenderedPage>
}

const app = express()
const isProd = process.env.NODE_ENV === 'production'

async function setupRenderer() {
  if (isProd) {
    const dist = path.resolve('dist')
    const clientDir = path.join(dist, 'client')
    app.use(express.static(clientDir, { index: false }))

    const template = await readFile(path.join(clientDir, 'index.html'), 'utf8')
    const entry = pathToFileURL(path.join(dist, 'ssr/entry-server.js'))
    const renderer: RenderModule = await import(entry.href)
    return async () => ({ template, renderer })
  }

  const { createServer } = await import('vite')
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
  })
  app.use(vite.middlewares)

  return async (url: string) => {
    const html = await readFile('index.html', 'utf8')
    const template = await vite.transformIndexHtml(url, html)
    const renderer = (await vite.ssrLoadModule(
      '/src/entry-server.tsx'
    )) as RenderModule
    return { template, renderer }
  }
}

async function startServer() {
  const loadRenderer = await setupRenderer()
  const port = isProd
    ? Number(process.env.SSR_PORT) || 3002
    : Number(process.env.CLIENT_PORT) || 3000

  app.use(checkAuth)
  app.use(async (req, res) => {
    try {
      const { template, renderer } = await loadRenderer(req.originalUrl)
      const request = new Request(
        `${req.protocol}://${req.get('host')}${req.originalUrl}`,
        {
          method: req.method,
        }
      )
      const result = await renderer
        .renderPage(request, res.locals.user)
        .catch(renderer.renderErrorPage)

      if ('redirect' in result) {
        res.redirect(result.statusCode, result.redirect)
        return
      }

      const page = template
        .replace('<!--ssr-outlet-->', () => result.markup)
        .replace('<!--antd-styles-->', () => result.antdStyleTags)
        .replace(
          '<!--initial-state-->',
          () => `<script>window.__INITIAL_STATE__ = ${result.state}</script>`
        )

      res.status(result.statusCode).type('html').send(page)
    } catch (error) {
      console.error('SSR render failed:', error)
      res.status(500).send('Internal Server Error')
    }
  })

  app.listen(port, () => {
    console.log(`SSR server is listening on port: ${port}`)
  })
}

startServer()
