import type { WhereOptions } from 'sequelize'
import { Comment } from '../tables/Comment'
import type { BaseRESTService } from './BaseRESTService'

export interface FindCommentRequest {
  id?: number
  topicId?: number
  limit?: number
  offset?: number
}

export interface CreateCommentRequest {
  data: {
    content: string
    topicId: number
    authorId: number
    parentId?: number | null
  }
}

export interface UpdateCommentRequest {
  id: number
  content: string
}

export class ForumCommentService implements BaseRESTService {
  public create = (data: CreateCommentRequest['data']) => {
    return Comment.create(data)
  }

  public find = (query: FindCommentRequest = {}) => {
    const { id, topicId, limit = 20, offset = 0 } = query
    const where: WhereOptions = {}

    if (id !== undefined) {
      where.id = id
    }

    if (topicId !== undefined) {
      where.topicId = topicId
    }

    return Comment.findAndCountAll({
      where,
      limit,
      offset,
      order: [
        ['createdAt', 'ASC'],
        ['id', 'ASC'],
      ],
    })
  }

  public findOne = (id: number, topicId?: number) => {
    return Comment.findOne({
      where: {
        id,
        ...(topicId !== undefined ? { topicId } : {}),
      },
    })
  }

  public update = async (data: UpdateCommentRequest) => {
    const { id, content } = data
    const [updatedCount, updatedRows] = await Comment.update(
      { content },
      {
        where: { id },
        returning: true,
      }
    )

    return updatedCount > 0 ? updatedRows[0] : null
  }

  public delete = (id: number) => {
    return Comment.destroy({
      where: { id },
    })
  }
}

export const forumCommentService = new ForumCommentService()
