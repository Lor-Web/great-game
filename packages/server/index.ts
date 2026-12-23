import path from 'node:path'
import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import { apiRouter } from './api'
import themeRouter from './api/themeRouter'
import { checkAuth } from './auth'
import { createSequelizeAndSync } from './db'
import router from './routes'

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

app.use('/api/theme', express.json(), themeRouter)
app.use('/api', checkAuth, apiRouter, express.json(), router)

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
}

startServer()
