import { z } from 'zod'

export const ReactionSummarySchema = z.object({
  code: z.string(),
  count: z.number().int().nonnegative(),
  reactedByMe: z.boolean(),
})

export const ReactionListSchema = z.array(ReactionSummarySchema)

export type ReactionSummary = z.infer<typeof ReactionSummarySchema>

export type ReactionTarget = 'topics' | 'comments'
