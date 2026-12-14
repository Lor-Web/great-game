import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'

// Импортировать подключение к БД (например, dbConnect / sequelize) и роутеры API
// import { dbConnect } from './db'
// import { apiRouter } from './routes'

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

app.get('/api/forum', (_req, res) => {
  res.json({ status: 'ok' })
})

// Подключение  API-роутов (форум, топики, комментарии и т. д.)
// app.use('/api', apiRouter)

async function startServer() {
  try {
    // 1. Сначала подключаемся к PostgreSQL (раскомментируйте, когда добавите БД)
    // await dbConnect()

    // 2. Затем запускаем HTTP-сервер
    app.listen(port, () => {
      console.log(`API Server is listening on port: ${port}`)
    })
  } catch (error) {
    console.error('Failed to start server:', error)
    process.exit(1)
  }
}

startServer()
