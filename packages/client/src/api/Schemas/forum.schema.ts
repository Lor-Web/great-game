import { z } from 'zod'

export const ForumTopicDataSchema = z.object({
  id: z.number(),
  title: z.string(),
  authorId: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
  //lastMessage: z.string(),
})

export const ForumTopicResponseSchema = z.object({
  count: z.number(),
  rows: z.array(ForumTopicDataSchema),
})

export const ForumCommentSchema = z.object({
  id: z.number(),
  content: z.string(),
  authorId: z.number(),
  parentId: z.number().nullish(),
  createdAt: z.string(),
  updatedAt: z.string(),
  topicId: z.number(),
})

export const ForumCommentsResponseSchema = z.object({
  count: z.number(),
  rows: z.array(ForumCommentSchema),
})

export type ForumComment = z.infer<typeof ForumCommentSchema>
export type ForumCommentsResponse = z.infer<typeof ForumCommentsResponseSchema>
export type ForumTopicResponse = z.infer<typeof ForumTopicResponseSchema>
