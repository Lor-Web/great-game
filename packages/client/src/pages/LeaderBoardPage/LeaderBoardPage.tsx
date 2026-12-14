import { Button } from 'antd'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BASE_URL } from '../../api/config'
import leaderboardAPI from '../../api/Models/leaderboard-api'
import { MAIN_PAGE_PATH } from '../../shared/constants/routes.constant'
import { LeaderBoardTable } from './LeaderBoardTable/LeaderBoardTable'
import styles from './leaderboard-page.module.css'
import type { LeaderboardRecord } from './types'

export const LeaderBoardPage = () => {
  const [players, setPlayers] = useState<LeaderboardRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const controllerRef = useRef<AbortController | null>(null)

  const loadLeaderboard = useCallback(async (signal: AbortSignal) => {
    setLoading(true)
    setError(false)

    try {
      const data = await leaderboardAPI.getAll(6, 0, signal)

      const topPlayers = data.map((player, index) => ({
        id: player.user?.id ?? `legacy-${index}`,
        nickname: player.data.nickname,
        score: player.data.score,
        avatar: player.data.avatar
          ? `${BASE_URL}/resources${player.data.avatar}`
          : undefined,
      }))

      setPlayers(topPlayers)
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'reason' in error &&
        error.reason === 'Request aborted'
      ) {
        return
      }

      console.error('Не удалось загрузить таблицу лидеров:', error)
      setError(true)
    } finally {
      if (!signal.aborted) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    controllerRef.current = controller

    void loadLeaderboard(controller.signal)

    return () => {
      controller.abort()
      controllerRef.current = null
    }
  }, [loadLeaderboard])

  const handleRetry = () => {
    controllerRef.current?.abort()

    const controller = new AbortController()
    controllerRef.current = controller

    void loadLeaderboard(controller.signal)
  }

  return (
    <div className={styles.background}>
      <h1 className={styles.title}>LEADERBOARD</h1>

      {error ? (
        <div>
          <p>Не удалось загрузить таблицу лидеров.</p>
          <Button onClick={handleRetry}>Повторить</Button>
        </div>
      ) : (
        <LeaderBoardTable players={players} loading={loading} />
      )}

      <nav className={styles.navigation}>
        <Link to={MAIN_PAGE_PATH} className={styles.navigationLink}>
          На главную
        </Link>
      </nav>
    </div>
  )
}
