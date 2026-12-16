import { Sequelize } from 'sequelize'
import type { SequelizeOptions } from 'sequelize-typescript'
import { Comment } from './tables/Comment'
import { Topic } from './tables/Topic'

const {
  POSTGRES_HOST,
  POSTGRES_USER,
  POSTGRES_PASSWORD,
  POSTGRES_DB,
  POSTGRES_PORT,
} = process.env

export const createCSequelizeAndSync = async (): Promise<Sequelize | null> => {
  try {
    const sequelizeOptions: SequelizeOptions = {
      host: POSTGRES_HOST || 'postgres',
      port: Number(POSTGRES_PORT) || 5432,
      username: POSTGRES_USER || 'postgres',
      password: POSTGRES_PASSWORD || 'postgres',
      database: POSTGRES_DB || 'postgres',
      dialect: 'postgres',
      models: [Topic, Comment],
    }

    const sequelize = new Sequelize(sequelizeOptions)
    await sequelize.authenticate()
    await sequelize.sync({ force: true })

    return sequelize
  } catch (e) {
    console.error(e)
  }

  return null
}
