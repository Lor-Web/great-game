import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import { createCSequelizeAndSync } from './db'
import router from './routes'

dotenv.config()

const app = express()
const port = Number(process.env.SERVER_PORT) || 3001

app.use(
  cors({
    origin: true,
    credentials: true,
  })
)

app.use(express.json())
app.use('/api', router)

async function startServer() {
  try {
    await createCSequelizeAndSync()

    app.listen(port, () => {
      console.log(`API Server is listening on port: ${port}`)
    })
  } catch (error) {
    console.error('Failed to start server:', error)
    process.exit(1)
  }
}

startServer()
