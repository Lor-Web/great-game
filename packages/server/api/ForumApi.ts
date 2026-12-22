import { ForeignKeyConstraintError } from 'sequelize'
import {
  type CreateCommentRequest,
  forumCommentService,
} from '../services/ForumCommentService'
import {
  forumReactionService,
  ReactionLimitError,
  type ReactionSummary,
  type ReactionTarget,
} from '../services/ForumReactionService'
import {
  type CreateTopicRequest,
  forumTopicService,
} from '../services/ForumTopicService'
import type { Comment } from '../tables/Comment'
import type { Reaction } from '../tables/Reaction'
import type { Topic } from '../tables/Topic'
import type {
  ExpressRequestModeledType,
  ExpressResponseModeledType,
} from '../types/expresst'
import type { CreateReactionInput } from '../validators/forumSchemas'

type PaginatedResponse<T> = {
  rows: T[]
  count: number
}

type TopicsQuery = {
  title?: string
  limit?: string
  offset?: string
}

type CommentsQuery = {
  limit?: string
  offset?: string
}

type ReactionTargetType = 'comment' | 'topic'

export class ForumAPI {
  public static createTopic = async (
    request: ExpressRequestModeledType<CreateTopicRequest>,
    response: ExpressResponseModeledType<Topic>
  ) => {
    try {
      const {
        body: {
          data: { title },
        },
      } = request
      const authorId = response.locals.user?.id

      if (!title?.trim() || !authorId) {
        return response
          .status(400)
          .json({ reason: 'Не переданы обязательные поля: title или authorId' })
      }

      const topic = await forumTopicService.create({ title, authorId })
      return response.status(201).json(topic)
    } catch (error) {
      return response.status(500).json({ reason: 'Ошибка при создании топика' })
    }
  }

  public static getTopics = async (
    request: ExpressRequestModeledType<
      unknown,
      Record<string, string>,
      TopicsQuery
    >,
    response: ExpressResponseModeledType<PaginatedResponse<Topic>>
  ) => {
    try {
      const { title, limit, offset } = request.query
      const result = await forumTopicService.find({
        title: typeof title === 'string' ? title : undefined,
        limit: limit ? Number(limit) : 10,
        offset: offset ? Number(offset) : 0,
      })

      return response.status(200).json(result)
    } catch (error) {
      return response
        .status(500)
        .json({ reason: 'Ошибка при получении списка топиков' })
    }
  }

  public static getTopicById = async (
    request: ExpressRequestModeledType<unknown, { id: string }>,
    response: ExpressResponseModeledType<Topic>
  ) => {
    try {
      const id = Number(request.params.id)
      if (Number.isNaN(id)) {
        return response.status(400).json({ reason: 'Некорректный ID топика' })
      }

      const topic = await forumTopicService.findById(id)
      if (!topic) {
        return response.status(404).json({ reason: 'Топик не найден' })
      }

      return response.status(200).json(topic)
    } catch (error) {
      return response
        .status(500)
        .json({ reason: 'Ошибка при получении топика' })
    }
  }

  public static updateTopic = async (
    request: ExpressRequestModeledType<{ title: string }, { id: string }>,
    response: ExpressResponseModeledType<Topic>
  ) => {
    try {
      const id = Number(request.params.id)
      const { title } = request.body

      if (Number.isNaN(id) || !title?.trim()) {
        return response
          .status(400)
          .json({ reason: 'Некорректный ID или пустой заголовок' })
      }

      const updatedTopic = await forumTopicService.update({ id, title })
      if (!updatedTopic) {
        return response.status(404).json({ reason: 'Топик не найден' })
      }

      return response.status(200).json(updatedTopic)
    } catch (error) {
      return response
        .status(500)
        .json({ reason: 'Ошибка при обновлении топика' })
    }
  }

  public static deleteTopic = async (
    request: ExpressRequestModeledType<unknown, { id: string }>,
    response: ExpressResponseModeledType<{ deleted: boolean }>
  ) => {
    try {
      const id = Number(request.params.id)
      if (Number.isNaN(id)) {
        return response.status(400).json({ reason: 'Некорректный ID топика' })
      }

      const deletedCount = await forumTopicService.delete(id)
      if (deletedCount === 0) {
        return response.status(404).json({ reason: 'Топик не найден' })
      }

      return response.status(200).json({ deleted: true })
    } catch (error) {
      return response.status(500).json({ reason: 'Ошибка при удалении топика' })
    }
  }

  public static createComment = async (
    request: ExpressRequestModeledType<
      Omit<CreateCommentRequest, 'topicId'>,
      { topicId: string }
    >,
    response: ExpressResponseModeledType<Comment>
  ) => {
    try {
      const topicId = Number(request.params.topicId)
      const { content, parentId } = request.body.data
      const authorId = response.locals.user?.id

      if (Number.isNaN(topicId) || !content?.trim() || !authorId) {
        return response
          .status(400)
          .json({ reason: 'Не переданы обязательные поля комментария' })
      }

      let parentComment: Comment | null = null

      if (parentId !== undefined && parentId !== null) {
        parentComment = await forumCommentService.findOne(
          parentId ?? 0,
          topicId
        )

        if (!parentComment) {
          return response
            .status(400)
            .json({ reason: 'Родительский комментарий не найден' })
        }
      }

      const comment = await forumCommentService.create({
        topicId,
        content,
        authorId,
        parentId: parentId ? parentComment?.id : null,
      })

      return response.status(201).json(comment)
    } catch (error) {
      return response
        .status(500)
        .json({ reason: 'Ошибка при создании комментария' })
    }
  }

  public static getComments = async (
    request: ExpressRequestModeledType<
      unknown,
      { topicId: string },
      CommentsQuery
    >,
    response: ExpressResponseModeledType<PaginatedResponse<Comment>>
  ) => {
    try {
      console.log(
        'Get comments request received',
        request.params,
        request.query
      )
      const topicId = Number(request.params.topicId)
      if (Number.isNaN(topicId)) {
        return response.status(400).json({ reason: 'Некорректный ID топика' })
      }

      const { limit, offset } = request.query
      const result = await forumCommentService.find({
        topicId,
        limit: limit ? Number(limit) : 20,
        offset: offset ? Number(offset) : 0,
      })

      return response.status(200).json(result)
    } catch (error) {
      return response
        .status(500)
        .json({ reason: 'Ошибка при получении комментариев' })
    }
  }

  public static updateComment = async (
    request: ExpressRequestModeledType<{ content: string }, { id: string }>,
    response: ExpressResponseModeledType<Comment>
  ) => {
    try {
      const id = Number(request.params.id)
      const { content } = request.body

      if (Number.isNaN(id) || !content?.trim()) {
        return response
          .status(400)
          .json({ reason: 'Некорректный ID или пустой контент комментария' })
      }

      const updatedComment = await forumCommentService.update({ id, content })
      if (!updatedComment) {
        return response.status(404).json({ reason: 'Комментарий не найден' })
      }

      return response.status(200).json(updatedComment)
    } catch (error) {
      return response
        .status(500)
        .json({ reason: 'Ошибка при обновлении комментария' })
    }
  }

  public static deleteComment = async (
    request: ExpressRequestModeledType<unknown, { id: string }>,
    response: ExpressResponseModeledType<{ deleted: boolean }>
  ) => {
    try {
      const id = Number(request.params.id)
      if (Number.isNaN(id)) {
        return response
          .status(400)
          .json({ reason: 'Некорректный ID комментария' })
      }

      const deletedCount = await forumCommentService.delete(id)
      if (deletedCount === 0) {
        return response.status(404).json({ reason: 'Комментарий не найден' })
      }

      return response.status(200).json({ deleted: true })
    } catch (error) {
      return response
        .status(500)
        .json({ reason: 'Ошибка при удалении комментария' })
    }
  }

  private static getReactionTarget = (
    type: ReactionTargetType,
    id: number
  ): ReactionTarget => {
    return type === 'comment' ? { commentId: id } : { topicId: id }
  }

  private static findReactionTarget = (
    type: ReactionTargetType,
    id: number
  ) => {
    return type === 'comment'
      ? forumCommentService.findOne(id)
      : forumTopicService.findById(id)
  }

  public static createReaction =
    (type: ReactionTargetType) =>
    async (
      request: ExpressRequestModeledType<CreateReactionInput, { id: string }>,
      response: ExpressResponseModeledType<Reaction>
    ) => {
      const notFoundReason =
        type === 'comment' ? 'Комментарий не найден' : 'Топик не найден'

      try {
        const id = Number(request.params.id)
        const authorId = Number(response.locals.user?.id)
        const { code } = request.body

        if (!Number.isInteger(authorId) || authorId <= 0) {
          return response
            .status(403)
            .json({ reason: 'Пользователь не авторизован' })
        }

        const entity = await ForumAPI.findReactionTarget(type, id)

        if (!entity) {
          return response.status(404).json({ reason: notFoundReason })
        }

        const target = ForumAPI.getReactionTarget(type, id)

        const [reaction, created] = await forumReactionService.create({
          ...target,
          authorId,
          code,
        })

        if (!created) {
          return response.status(409).json({ reason: 'Реакция уже существует' })
        }

        return response.status(201).json(reaction)
      } catch (error) {
        if (error instanceof ReactionLimitError) {
          return response.status(409).json({ reason: error.message })
        }

        if (error instanceof ForeignKeyConstraintError) {
          return response.status(404).json({ reason: notFoundReason })
        }

        return response
          .status(500)
          .json({ reason: 'Ошибка при создании реакции' })
      }
    }

  public static getReactions =
    (type: ReactionTargetType) =>
    async (
      request: ExpressRequestModeledType<unknown, { id: string }>,
      response: ExpressResponseModeledType<ReactionSummary[]>
    ) => {
      try {
        const id = Number(request.params.id)
        const authorId = Number(response.locals.user?.id)

        if (!Number.isInteger(authorId) || authorId <= 0) {
          return response
            .status(403)
            .json({ reason: 'Пользователь не авторизован' })
        }

        const entity = await ForumAPI.findReactionTarget(type, id)

        if (!entity) {
          return response.status(404).json({
            reason:
              type === 'comment' ? 'Комментарий не найден' : 'Топик не найден',
          })
        }

        const target = ForumAPI.getReactionTarget(type, id)

        const reactions = await forumReactionService.find(target, authorId)

        return response.status(200).json(reactions)
      } catch (error) {
        return response
          .status(500)
          .json({ reason: 'Ошибка при получении реакций' })
      }
    }

  public static deleteReaction =
    (type: ReactionTargetType) =>
    async (
      request: ExpressRequestModeledType<unknown, { id: string; code: string }>,
      response: ExpressResponseModeledType<{ deleted: boolean }>
    ) => {
      try {
        const id = Number(request.params.id)
        const authorId = Number(response.locals.user?.id)
        const code = request.params.code.trim()

        if (!Number.isInteger(authorId) || authorId <= 0) {
          return response
            .status(403)
            .json({ reason: 'Пользователь не авторизован' })
        }

        const entity = await ForumAPI.findReactionTarget(type, id)

        if (!entity) {
          return response.status(404).json({
            reason:
              type === 'comment' ? 'Комментарий не найден' : 'Топик не найден',
          })
        }

        const target = ForumAPI.getReactionTarget(type, id)

        const deletedCount = await forumReactionService.delete({
          ...target,
          authorId,
          code,
        })

        if (deletedCount === 0) {
          return response.status(404).json({ reason: 'Реакция не найдена' })
        }

        return response.status(200).json({ deleted: true })
      } catch (error) {
        return response
          .status(500)
          .json({ reason: 'Ошибка при удалении реакции' })
      }
    }
}
