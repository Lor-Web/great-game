import { z } from 'zod'
import {
  createPositiveIntSchema,
  nonNegativeIntSchema,
  positiveIntSchema,
} from './common'

const MAX_COMMENT_LENGTH = 5000

export const topicTitleSchema = z.object({
  data: z.object({
    title: z
      .string({
        error: issue =>
          issue.input === undefined
            ? 'Поле title обязательно'
            : 'Поле title должно быть строкой',
      })
      .trim()
      .min(1, 'Заголовок топика не может быть пустым')
      .max(255, 'Заголовок не должен превышать 255 символов'),
  }),
})

export const commentContentSchema = z.object({
  data: z.object({
    content: z
      .string({
        error: issue =>
          issue.input === undefined
            ? 'Поле content обязательно'
            : 'Поле content должно быть строкой',
      })
      .trim()
      .min(1, 'Текст комментария не может быть пустым')
      .max(
        MAX_COMMENT_LENGTH,
        `Комментарий не должен превышать ${MAX_COMMENT_LENGTH} символов`
      ),
  }),
})

export const idParamSchema = z.object({
  id: positiveIntSchema,
})

export const topicIdParamSchema = z.object({
  topicId: positiveIntSchema,
})

export const paginationQuerySchema = z.object({
  title: z.string().trim().optional(),
  limit: createPositiveIntSchema(100).default(10),
  offset: nonNegativeIntSchema.default(0),
})

export type CreateTopicInput = z.infer<typeof topicTitleSchema>
export type CommentContentInput = z.infer<typeof commentContentSchema>
