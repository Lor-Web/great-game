import { z } from 'zod'
import { ALLOWED_EMOJI_CODES } from '../constants/allowedEmojiCodes'
import {
  createPositiveIntSchema,
  nonNegativeIntSchema,
  positiveIntSchema,
} from './common'

const MAX_COMMENT_LENGTH = 5000

const reactionCodeSchema = z
  .string({
    error: issue =>
      issue.input === undefined
        ? 'Поле code обязательно'
        : 'Поле code должно быть строкой',
  })
  .trim()
  .min(1, 'Код реакции не может быть пустым')
  .max(255, 'Код реакции не должен превышать 255 символов')
  .regex(/^[0-9a-f]+(?:-[0-9a-f]+)*$/, 'Некорректный код реакции')
  .refine(code => ALLOWED_EMOJI_CODES.has(code), 'Недопустимый код эмодзи')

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

export const reactionCodeBodySchema = z.object({
  code: reactionCodeSchema,
})

export const reactionParamsSchema = z.object({
  id: positiveIntSchema,
  code: reactionCodeSchema,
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
export type CreateReactionInput = z.infer<typeof reactionCodeBodySchema>
