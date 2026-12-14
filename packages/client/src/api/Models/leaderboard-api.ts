import {
  type LeaderboardResponse,
  LeaderboardResponseSchema,
} from '../Schemas/leaderboard.schema'
import HTTPTransport from '../services/HTTPTransport'

const httpTransport = new HTTPTransport()

export const LEADERBOARD_TEAM_NAME = 'great-game-mario'
export const LEADERBOARD_RATING_FIELD = 'score'

export interface LeaderboardData {
  score: number
  nickname: string
  avatar: string | null
}

export interface LeaderboardRequest extends Record<string, unknown> {
  data: LeaderboardData
  ratingFieldName: string
  teamName: string
}

export interface LeaderboardAllRequest extends Record<string, unknown> {
  ratingFieldName: string
  cursor: number
  limit: number
}

class LeaderboardAPI {
  addResult(data: LeaderboardData) {
    const requestData: LeaderboardRequest = {
      data,
      ratingFieldName: LEADERBOARD_RATING_FIELD,
      teamName: LEADERBOARD_TEAM_NAME,
    }

    return httpTransport.post<void>('/leaderboard', {
      data: requestData,
    })
  }

  getAll(limit: number, cursor: number, signal?: AbortSignal) {
    const requestData: LeaderboardAllRequest = {
      ratingFieldName: LEADERBOARD_RATING_FIELD,
      cursor,
      limit,
    }

    return httpTransport.post<LeaderboardResponse>(
      `/leaderboard/${LEADERBOARD_TEAM_NAME}`,
      {
        data: requestData,
        signal,
        validate: response =>
          LeaderboardResponseSchema.safeParse(response).success,
      }
    )
  }
}

export default new LeaderboardAPI()
