import type { SequelizeOptions } from 'sequelize-typescript'
import { Sequelize } from 'sequelize-typescript'
import { createReactions } from './migrations/createReactions'
import { createThemes } from './migrations/createThemes'
import { Comment } from './tables/Comment'
import { Reaction } from './tables/Reaction'
import { SiteTheme } from './tables/SiteTheme'
import { ThemeOwner } from './tables/ThemeOwner'
import { Topic } from './tables/Topic'
import { UserTheme } from './tables/UserTheme'

export const createSequelizeAndSync = async (): Promise<Sequelize | null> => {
  const { POSTGRES_HOST, POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB } =
    process.env

  const models = [Topic, Comment, Reaction, SiteTheme, ThemeOwner, UserTheme]

  const sequelizeOptions: SequelizeOptions = {
    host: POSTGRES_HOST || 'postgres',
    port: 5432,
    username: POSTGRES_USER || 'postgres',
    password: POSTGRES_PASSWORD || 'postgres',
    database: POSTGRES_DB || 'postgres',
    dialect: 'postgres',
    models,
  }

  const sequelize = process.env.DATABASE_URL
    ? new Sequelize(process.env.DATABASE_URL, {
        dialect: 'postgres',
        models,
      })
    : new Sequelize(sequelizeOptions)

  await sequelize.authenticate()

  await Topic.sync()
  await Comment.sync()
  await createReactions(sequelize)
  await createThemes(sequelize)

  await sequelize.sync()

  await SiteTheme.findOrCreate({
    where: { theme: 'light' },
    defaults: {
      theme: 'light',
      description: 'Light theme',
    },
  })

  await SiteTheme.findOrCreate({
    where: { theme: 'dark' },
    defaults: {
      theme: 'dark',
      description: 'Dark theme',
    },
  })

  return sequelize
}
