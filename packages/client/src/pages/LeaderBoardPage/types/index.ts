export interface LeaderboardRecord {
  id: number | string
  nickname: string
  score: number
  avatar?: string
}

export interface LeaderBoardTableProps {
  players: LeaderboardRecord[]
  loading: boolean
}
