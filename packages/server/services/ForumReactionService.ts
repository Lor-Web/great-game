import { Reaction } from '../tables/Reaction'
import type { BaseRESTService } from './BaseRESTService'

export interface CreateReactionRequest {
  code: string
  commentId: number
  authorId: number
}

export interface ReactionSummary {
  code: string
  count: number
  reactedByMe: boolean
}

export interface DeleteReactionRequest {
  code: string
  commentId: number
  authorId: number
}

export class ForumReactionService implements BaseRESTService {
  public create = (data: CreateReactionRequest) => {
    const { commentId, authorId, code } = data

    return Reaction.findOrCreate({
      where: { commentId, authorId, code },
      defaults: data,
    })
  }

  public find = async (
    commentId: number,
    authorId: number
  ): Promise<ReactionSummary[]> => {
    const reactions = await Reaction.findAll({
      where: { commentId },
    })

    const groupedReactions = new Map<string, ReactionSummary>()

    for (const reaction of reactions) {
      const existing = groupedReactions.get(reaction.code)

      if (existing) {
        existing.count += 1

        if (reaction.authorId === authorId) {
          existing.reactedByMe = true
        }
      } else {
        groupedReactions.set(reaction.code, {
          code: reaction.code,
          count: 1,
          reactedByMe: reaction.authorId === authorId,
        })
      }
    }

    return Array.from(groupedReactions.values())
  }

  public delete = (data: DeleteReactionRequest) => {
    const { commentId, authorId, code } = data

    return Reaction.destroy({
      where: { commentId, authorId, code },
    })
  }
}

export const forumReactionService = new ForumReactionService()
