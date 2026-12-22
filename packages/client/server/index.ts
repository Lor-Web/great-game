import { readFile } from 'node:fs/promises'
import path from 'node:path'
import express from 'express'

type RenderedPage = {
  markup: string
  state: string
  antdStyleTags: string
  statusCode: number
}

type RenderedRedirect = {
  statusCode: number
  redirect: string
}

const port = Number(process.env.SSR_PORT) || 3002
const app = express()

const distDir = path.resolve(__dirname, '..')

// статика собранного клиента
app.use('/assets', express.static(path.join(distDir, 'client', 'assets')))
app.use(express.static(path.join(distDir, 'client'), { index: false }))

const templatePromise = readFile(
  path.join(distDir, 'client', 'index.html'),
  'utf-8'
)

// eslint-disable-next-line @typescript-eslint/no-misused-promises
app.use(async (req, res) => {
  try {
    const ssrEntryPath = path.join(distDir, 'ssr', 'entry-server.js')
    const { renderPage, renderErrorPage } = (await import(ssrEntryPath)) as {
      renderPage: (request: Request, user?: unknown) => Promise<RenderedPage>
      renderErrorPage: (error: unknown) => Promise<RenderedPage>
    }

    const request = new Request(`http://localhost${req.originalUrl}`)
    const result = (await renderPage(request).catch(renderErrorPage)) as
      | RenderedPage
      | RenderedRedirect

    if ('redirect' in result) {
      res.redirect(result.statusCode, result.redirect)
      return
    }

    const template = await templatePromise

    const page = template
      .replace('<!--ssr-outlet-->', result.markup)
      .replace('<!--antd-styles-->', result.antdStyleTags)
      .replace(
        '<!--initial-state-->',
        `<script>window.__INITIAL_STATE__ = ${result.state}</script>`
      )

    res
      .status(result.statusCode ?? 200)
      .type('html')
      .send(page)
  } catch (error) {
    console.error('SSR render failed:', error)
    res.status(500).send('Internal Server Error')
  }
})

app.listen(port, () => {
  console.log(`SSR server is listening on port: ${port}`)
})
