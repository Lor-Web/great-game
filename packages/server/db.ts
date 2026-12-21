import { Client } from 'pg'

export const createClientAndConnect = async (): Promise<Client> => {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  })

  await client.connect()

  return client
}
