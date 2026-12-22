import { Op, type WhereOptions } from 'sequelize'
import { Topic } from '../tables/Topic'
import type { BaseRESTService } from './BaseRESTService'

export interface FindTopicRequest {
  id?: number
  title?: string
  limit?: number
  offset?: number
}

export interface CreateTopicRequest {
  data: {
    title: string
    authorId: number
  }
}

export interface UpdateTopicRequest {
  id: number
  title?: string
}

export class ForumTopicService implements BaseRESTService {
  public create = (d: CreateTopicRequest['data']) => {
    return Topic.create(d)
  }

  public find = (query: FindTopicRequest = {}) => {
    const { id, title, limit = 10, offset = 0 } = query
    const where: WhereOptions = {}

    if (id !== undefined) {
      where.id = id
    }

    if (title) {
      where.title = { [Op.iLike]: `%${title}%` }
    }

    return Topic.findAndCountAll({
      where,
      limit,
      offset,
      order: [
        ['createdAt', 'DESC'],
        ['id', 'DESC'],
      ],
    })
  }

  public findById = (id: number) => {
    return Topic.findByPk(id)
  }

  public update = async (data: UpdateTopicRequest) => {
    const { id, ...fieldsToUpdate } = data
    const [updatedCount, updatedRows] = await Topic.update(fieldsToUpdate, {
      where: { id },
      returning: true,
    })

    return updatedCount > 0 ? updatedRows[0] : null
  }

  public delete = (id: number) => {
    return Topic.destroy({
      where: { id },
    })
  }
}

export const forumTopicService = new ForumTopicService()
