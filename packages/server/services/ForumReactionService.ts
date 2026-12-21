import { QueryTypes } from 'sequelize'
import { Reaction } from '../tables/Reaction'
import type { BaseRESTService } from './BaseRESTService'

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
  public create = (data: CreateReactionRequest) => {
    return Reaction.findOrCreate({
      where: data,
      defaults: data,
    })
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
