import type { SequelizeOptions } from 'sequelize-typescript'
import { Sequelize } from 'sequelize-typescript'
import { createReactions } from './migrations/createReactions'
import { Comment } from './tables/Comment'
import { Reaction } from './tables/Reaction'
import { Topic } from './tables/Topic'

export const createSequelizeAndSync = async (): Promise<Sequelize | null> => {
  const { POSTGRES_HOST, POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB } =
    process.env

  const sequelizeOptions: SequelizeOptions = {
    host: POSTGRES_HOST || 'postgres',
    port: 5432,
    username: POSTGRES_USER || 'postgres',
    password: POSTGRES_PASSWORD || 'postgres',
    database: POSTGRES_DB || 'postgres',
    dialect: 'postgres',
    models: [Topic, Comment, Reaction],
  }

  const sequelize = process.env.DATABASE_URL
    ? new Sequelize(process.env.DATABASE_URL, {
        dialect: 'postgres',
        models: [Topic, Comment, Reaction],
      })
    : new Sequelize(sequelizeOptions)

  await sequelize.authenticate()

  await Topic.sync()
  await Comment.sync()
  await createReactions(sequelize)

  await sequelize.sync()

  return sequelize
}
