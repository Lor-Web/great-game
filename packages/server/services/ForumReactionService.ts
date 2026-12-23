import { QueryTypes, Transaction } from 'sequelize'
import { Reaction } from '../tables/Reaction'
import type { BaseRESTService } from './BaseRESTService'

const MAX_REACTIONS_PER_USER = 3

export class ReactionLimitError extends Error {
  constructor() {
    super(`Можно добавить не более ${MAX_REACTIONS_PER_USER} реакций`)
    this.name = 'ReactionLimitError'
  }
}

export type ReactionTarget =
  | { commentId: number; topicId?: never }
  | { topicId: number; commentId?: never }

export type CreateReactionRequest = ReactionTarget & {
  code: string
  authorId: number
}

export interface ReactionSummary {
  code: string
  count: number
  reactedByMe: boolean
}

export type DeleteReactionRequest = CreateReactionRequest

export class ForumReactionService implements BaseRESTService {
  public create = async (
    data: CreateReactionRequest
  ): Promise<[Reaction, boolean]> => {
    const sequelize = Reaction.sequelize

    if (!sequelize) {
      throw new Error('Database connection is not initialized')
    }

    const target: ReactionTarget =
      data.commentId !== undefined
        ? { commentId: data.commentId }
        : { topicId: data.topicId }

    const lockKey =
      data.commentId !== undefined
        ? `forum-reactions:comment:${data.commentId}:${data.authorId}`
        : `forum-reactions:topic:${data.topicId}:${data.authorId}`

    return sequelize.transaction(
      {
        isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED,
      },
      async transaction => {
        await sequelize.query(
          'SELECT pg_advisory_xact_lock(hashtextextended(:lockKey, 0))',
          {
            replacements: { lockKey },
            type: QueryTypes.SELECT,
            transaction,
          }
        )

        const existingReaction = await Reaction.findOne({
          where: data,
          transaction,
        })

        if (existingReaction) {
          return [existingReaction, false]
        }

        const count = await Reaction.count({
          where: {
            ...target,
            authorId: data.authorId,
          },
          transaction,
        })

        if (count >= MAX_REACTIONS_PER_USER) {
          throw new ReactionLimitError()
        }

        return Reaction.findOrCreate({
          where: data,
          defaults: data,
          transaction,
        })
      }
    )
  }

  public find = async (
    target: ReactionTarget,
    authorId: number
  ): Promise<ReactionSummary[]> => {
    const sequelize = Reaction.sequelize

    if (!sequelize) {
      throw new Error('Database connection is not initialized')
    }

    const isComment = target.commentId !== undefined

    const targetColumn = isComment ? 'commentId' : 'topicId'
    const targetId = isComment ? target.commentId : target.topicId

    return sequelize.query<ReactionSummary>(
      `
        SELECT
          code,
          COUNT(*)::integer AS count,
          BOOL_OR("authorId" = :authorId) AS "reactedByMe"
        FROM reactions
        WHERE "${targetColumn}" = :targetId
        GROUP BY code
      `,
      {
        replacements: {
          authorId,
          targetId,
        },
        type: QueryTypes.SELECT,
      }
    )
  }

  public delete = (data: DeleteReactionRequest) => {
    return Reaction.destroy({
      where: data,
    })
  }
}

export const forumReactionService = new ForumReactionService()
