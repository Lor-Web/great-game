import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BASE_URL } from '../../api/config'
import leaderboardAPI from '../../api/Models/leaderboard-api'
import { MAIN_PAGE_PATH } from '../../shared/constants/routes.constant'
import { LeaderBoardTable } from './LeaderBoardTable/LeaderBoardTable'
import styles from './leaderboard-page.module.css'
import type { LeaderboardRecord } from './types'

export const LeaderBoardPage = () => {
  const [players, setPlayers] = useState<LeaderboardRecord[]>([])

  useEffect(() => {
    leaderboardAPI
      .getAll()
      .then(data => {
        const topPlayers = data
          .sort((a, b) => b.data.score - a.data.score)
          .slice(0, 6)
          .map((player, index) => ({
            id: index + 1,
            nickname: player.data.nickname,
            score: player.data.score,
            avatar: player.data.avatar
              ? `${BASE_URL}/resources${player.data.avatar}`
              : undefined,
          }))

        setPlayers(topPlayers)
      })
      .catch(error => {
        console.error('Не удалось загрузить таблицу лидеров:', error)
      })
  }, [])

  return (
    <div className={styles.background}>
      <h1 className={styles.title}>LEADERBOARD</h1>

      <LeaderBoardTable players={players} />

      <nav className={styles.navigation}>
        <Link to={MAIN_PAGE_PATH} className={styles.navigationLink}>
          На главную
        </Link>
      </nav>
    </div>
  )
}
