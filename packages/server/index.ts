import path from 'node:path'
import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import type { ViteDevServer } from 'vite'
import { createClientAndConnect } from './db'

dotenv.config({ path: path.resolve(__dirname, '../../.env') })

const app = express()
const port = Number(process.env.SERVER_PORT) || 3001
const allowedOrigins = process.env.CLIENT_ORIGINS
  ? process.env.CLIENT_ORIGINS.split(',').map(origin => origin.trim())
  : ['http://localhost:3000']

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
)

app.use(express.json())
app.use('/api', router)

async function startServer() {
  try {
    await createSequelizeAndSync()

    app.listen(port, () => {
      console.log(`API Server is listening on port: ${port}`)
    })
  } catch (error) {
    console.error('Failed to start server:', error)
    process.exit(1)
  }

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

      const result = await entry.renderPage(request)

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

  try {
    await createClientAndConnect()
    console.log('Database connected')
  } catch (error) {
    console.error('Database connection failed:', error)
    process.exit(1)
  }

  app.listen(PORT, () => {
    console.log(
      `Server is running at http://localhost:${PORT} (${isProd ? 'prod' : 'dev'})`
    )
  })
}

startServer()
