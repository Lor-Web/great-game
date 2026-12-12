import { z } from 'zod'

export const LeaderboardDataSchema = z.object({
  score: z.number(),
  nickname: z.string(),
  avatar: z.string().nullable(),
})

export const LeaderboardResponseSchema = z.array(
  z.object({
    data: LeaderboardDataSchema,
    user: z
      .object({
        id: z.number(),
      })
      .optional(),
  })
)

export type LeaderboardResponse = z.infer<typeof LeaderboardResponseSchema>
