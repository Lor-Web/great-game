import fs from 'node:fs'
import path from 'node:path'
import express from 'express'

const PORT = Number(process.env.PORT ?? 3000)
const app = express()

// index: false — ключевое: статика отдаёт только ассеты
const clientDist = path.resolve(__dirname, '../client/dist/client')
app.use(express.static(clientDist, { index: false }))

const indexHtml = fs.readFileSync(path.join(clientDist, 'index.html'), 'utf-8')

const jsMatch = indexHtml.match(/src="(\/assets\/[^"]+\.js)"/)
const cssMatches = [...indexHtml.matchAll(/href="(\/assets\/[^"]+\.css)"/g)]

const assets = {
  js: jsMatch?.[1] ?? '/assets/index.js',
  css: cssMatches.map(m => m[1]),
}

const {
  renderPage,
  renderErrorPage,
} = require('../client/dist/ssr/entry-server')

app.use(async (req, res) => {
  try {
    const url = `http://localhost:${PORT}${req.url}`
    const request = new Request(url, {
      method: req.method,
      headers: req.headers as Record<string, string>,
    })

    const result = await renderPage(request, assets)

    if ('redirect' in result && result.redirect) {
      return res.redirect(result.statusCode, result.redirect)
    }
    res.status(result.statusCode).send(result.html)
  } catch (error) {
    console.error('SSR error:', error)
    const { html } = renderErrorPage(error)
    res.status(500).send(html)
  }
})

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`)
})
