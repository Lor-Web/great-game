import {
  type CreateCommentRequest,
  forumCommentService,
} from '../services/ForumCommentService'
import {
  type CreateTopicRequest,
  forumTopicService,
} from '../services/ForumTopicService'
import type { Comment } from '../tables/Comment'
import type { Topic } from '../tables/Topic'
import type {
  ExpressRequestModeledType,
  ExpressResponseModeledType,
} from '../types/expresst'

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
}
