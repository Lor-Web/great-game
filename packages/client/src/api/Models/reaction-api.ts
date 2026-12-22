import { SERVER_HOST } from '../../shared/constants/base.constant'
import {
  ReactionListSchema,
  type ReactionSummary,
  type ReactionTarget,
} from '../Schemas/reaction.schema'
import HTTPTransport from '../services/HTTPTransport'

const httpTransport = new HTTPTransport(SERVER_HOST)

class ReactionApi {
  getReactions(target: ReactionTarget, id: number, signal?: AbortSignal) {
    return httpTransport.get<ReactionSummary[]>(
      `/api/forum/${target}/${id}/reactions`,
      {
        signal,
        validate: response => ReactionListSchema.safeParse(response).success,
      }
    )
  }

  async addReaction(target: ReactionTarget, id: number, code: string) {
    await httpTransport.post(`/api/forum/${target}/${id}/reactions`, {
      data: { code },
    })
  }

  async deleteReaction(target: ReactionTarget, id: number, code: string) {
    await httpTransport.delete(
      `/api/forum/${target}/${id}/reactions/${encodeURIComponent(code)}`
    )
  }
}

export const reactionApi = new ReactionApi()
