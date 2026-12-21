import type { SequelizeOptions } from 'sequelize-typescript'
import { Sequelize } from 'sequelize-typescript'
import { Comment } from './tables/Comment'
import { Topic } from './tables/Topic'

export const createClientAndConnect = async (): Promise<Client> => {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  })

  await client.connect()

  return client
}
