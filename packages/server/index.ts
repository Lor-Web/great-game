import fs from 'node:fs'
import path from 'node:path'
import express from 'express'
import type { ViteDevServer } from 'vite'

const isProd = process.env.NODE_ENV === 'production'
const PORT = Number(process.env.PORT ?? 3000)

async function startServer() {
  const app = express()
  let vite: ViteDevServer | undefined

  const clientRoot = path.resolve(process.cwd(), '../client')
  const clientDist = path.resolve(clientRoot, 'dist/client')
  const ssrEntrySrc = path.resolve(clientRoot, 'src/entry-server.tsx')
  const ssrEntryDist = path.resolve(clientRoot, 'dist/ssr/entry-server.js')

  let prodAssets = { js: '/assets/index.js', css: [] as string[] }
  let prodRender: {
    renderPage: Function
    renderErrorPage: Function
  } | null = null

  if (!isProd) {
    const dynamicImport = new Function(
      'specifier',
      'return import(specifier)'
    ) as (specifier: string) => Promise<typeof import('vite')>
    const { createServer } = await dynamicImport('vite')

    const viteServer: ViteDevServer = await createServer({
      root: clientRoot,
      configFile: path.join(clientRoot, 'vite.config.ts'),
      server: { middlewareMode: true },
      appType: 'custom',
    })
    vite = viteServer
    app.use(viteServer.middlewares)
  } else {
    app.use(express.static(clientDist, { index: false }))

    const indexHtml = fs.readFileSync(
      path.join(clientDist, 'index.html'),
      'utf-8'
    )
    const jsMatch = indexHtml.match(/src="(\/assets\/[^"]+\.js)"/)
    const cssMatches = [...indexHtml.matchAll(/href="(\/assets\/[^"]+\.css)"/g)]

    prodAssets = {
      js: jsMatch?.[1] ?? '/assets/index.js',
      css: cssMatches.map(m => m[1]),
    }

    prodRender = require(ssrEntryDist)
  }

  app.use(async (req, res) => {
    const viteServer = vite

    try {
      const url = `http://localhost:${PORT}${req.url}`
      const request = new Request(url, {
        method: req.method,
        headers: req.headers as Record<string, string>,
      })

      if (viteServer) {
        let template = fs.readFileSync(
          path.join(clientRoot, 'index.html'),
          'utf-8'
        )
        template = await viteServer.transformIndexHtml(
          req.originalUrl,
          template
        )

        const entry = await viteServer.ssrLoadModule(ssrEntrySrc)
        const result = await entry.renderPage(request, { js: '', css: [] })

        if ('redirect' in result && result.redirect) {
          return res.redirect(result.statusCode, result.redirect)
        }

        const rootMatch = result.html.match(
          /<div id="root">([\s\S]*?)<\/div>\s*<script>window\.__INITIAL_STATE__/
        )
        const stateMatch = result.html.match(
          /<script>window\.__INITIAL_STATE__\s*=\s*([\s\S]*?)<\/script>/
        )
        const stylesMatch = result.html.match(/<style[\s\S]*?<\/style>/g)

        const appMarkup = rootMatch?.[1] ?? ''
        const initialState = stateMatch?.[1] ?? '{}'
        const antdStyles = stylesMatch ? stylesMatch.join('\n') : ''

        const html = template
          .replace('</head>', `${antdStyles}\n</head>`)
          .replace(
            '<div id="root"><!--ssr-outlet--></div>',
            `<div id="root">${appMarkup}</div>\n<script>window.__INITIAL_STATE__ = ${initialState}</script>`
          )

        return res.status(result.statusCode).send(html)
      }

      const result = await prodRender!.renderPage(request, prodAssets)

      if ('redirect' in result && result.redirect) {
        return res.redirect(result.statusCode, result.redirect)
      }

      res.status(result.statusCode).send(result.html)
    } catch (error) {
      if (viteServer) {
        viteServer.ssrFixStacktrace(error as Error)
      }
      console.error('SSR error:', error)

      try {
        const entry = viteServer
          ? await viteServer.ssrLoadModule(ssrEntrySrc)
          : prodRender
        const { html } = await entry!.renderErrorPage(error)
        res.status(500).send(html)
      } catch {
        res.status(500).send('Internal Server Error')
      }
    }
  })

  app.listen(PORT, () => {
    console.log(
      `Server is running at http://localhost:${PORT} (${isProd ? 'prod' : 'dev'})`
    )
  })
}

startServer()
