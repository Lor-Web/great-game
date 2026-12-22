import {
  type ForumCommentsResponse,
  ForumCommentsResponseSchema,
  type ForumTopicDataSchema,
  type ForumTopicResponse,
  ForumTopicResponseSchema,
} from '../Schemas/forum.schema'
import HTTPTransport from '../services/HTTPTransport'

const httpTransport = new HTTPTransport('http://localhost:3001/') //todo take baseURL from env

export interface ForumTopicData {
  title: string
}

export interface ForumTopicRequest extends Record<string, unknown> {
  data: ForumTopicData
}

export interface ForumTopicAllRequest extends Record<string, unknown> {
  cursor: number
  limit: number
}

export interface ForumCommentData {
  content: string
  topicId: number
  parentId?: number // Опционально: передается, если это ответ на другой комментарий
}

export interface ForumCommentRequest extends Record<string, unknown> {
  data: ForumCommentData
}

export interface ForumCommentsGetRequest extends Record<string, unknown> {
  limit: number
  offset: number
}

class ForumApi {
  addTopic(data: ForumTopicData) {
    const requestData: ForumTopicRequest = { data }
    return httpTransport.post<void>('/api/forum/topics', {
      data: requestData,
    })
  }

  getTopics(limit: number, cursor: number, signal?: AbortSignal) {
    const requestData: ForumTopicAllRequest = {
      cursor,
      limit,
    }

    return httpTransport.get<ForumTopicResponse>('/api/forum/topics', {
      data: requestData,
      signal,
      validate: response =>
        ForumTopicResponseSchema.safeParse(response).success,
    })
  }

  addComment(data: ForumCommentData) {
    const requestData: ForumCommentRequest = { data }
    return httpTransport.post<void>(
      `/api/forum/topics/${data.topicId}/comments`,
      {
        data: requestData,
      }
    )
  }

  getComments(
    topicId: number,
    limit: number,
    offset: number,
    signal?: AbortSignal
  ) {
    const requestData: ForumCommentsGetRequest = {
      limit,
      offset,
    }

    return httpTransport.get<ForumCommentsResponse>(
      `/api/forum/topics/${topicId}/comments`,
      {
        data: requestData,
        signal,
        validate: response => {
          const result = ForumCommentsResponseSchema.safeParse(response)
          if (!result.success) {
            console.error('Zod error:', result.error.format())
          }
          return result.success
        },
      }
    )
  }
}

export const forumApi = new ForumApi()
