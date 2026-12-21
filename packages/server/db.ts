import { Sequelize } from 'sequelize-typescript'
import { createReactions } from './migrations/createReactions'
import { Comment } from './tables/Comment'
import { Reaction } from './tables/Reaction'
import { Topic } from './tables/Topic'

export const createSequelizeAndSync = async (): Promise<Sequelize> => {
  const sequelize = new Sequelize(
    process.env.DATABASE_URL ||
      'postgres://postgres:postgres@postgres:5432/postgres',
    {
      dialect: 'postgres',
      models: [Topic, Comment, Reaction],
    }
  )

  await sequelize.authenticate()

  await Topic.sync()
  await Comment.sync()

  await createReactions(sequelize)

  await sequelize.sync()

  return sequelize
}
