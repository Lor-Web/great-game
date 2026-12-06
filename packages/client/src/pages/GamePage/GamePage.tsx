import { useCallback, useEffect, useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import leaderboardAPI from '../../api/Models/leaderboard-api'
import type { CharacterSkin } from '../../features/Game/constants'
import { SpriteId } from '../../features/Game/enums'
import Game from '../../features/Game/Game'
import { MAIN_PAGE_PATH } from '../../shared/constants/routes.constant'
import { restore } from '../../store/gameSlice'
import { useAppSelector } from '../../store/hooks'
import { DIFFICULTY_SETTINGS, type Difficulty } from './constants'
import { GameOver } from './GameOver/GameOver'
import { GameStart } from './GameStart/GameStart'
import { GameStats } from './GameStats/GameStats'

import styles from './game-page.module.css'

type GameStatus = 'ready' | 'playing' | 'finished' | 'won'

export const GamePage = () => {
  const dispatch = useDispatch()
  const user = useAppSelector(state => state.user.user)
  const score = useAppSelector(state => state.game.score)
  const submittedSession = useRef<number | null>(null)
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [selectedSkin, setSelectedSkin] = useState<CharacterSkin>(
    SpriteId.Knight
  )
  const { lives, duration } = DIFFICULTY_SETTINGS[difficulty]
  const [gameStatus, setGameStatus] = useState<GameStatus>('ready')
  const [timeLeft, setTimeLeft] = useState<number>(duration)
  const [gameSession, setGameSession] = useState(0)
  const [gameStats, setGameStats] = useState<{ lives: number; world: number }>({
    lives,
    world: 1,
  })

  useEffect(() => {
    dispatch(restore())
  }, [dispatch])

  useEffect(() => {
    if (gameStatus !== 'playing') {
      return
    }

    const endTime = Date.now() + duration * 1000

    const timer = setInterval(() => {
      const remainingSeconds = Math.max(
        0,
        Math.ceil((endTime - Date.now()) / 1000)
      )
      setTimeLeft(remainingSeconds)
    }, 1000)

    return () => clearInterval(timer)
  }, [gameStatus, duration])

  useEffect(() => {
    if (gameStatus === 'playing' && (timeLeft === 0 || gameStats.lives <= 0)) {
      setGameStatus('finished')
    }
  }, [gameStatus, timeLeft, gameStats.lives])

  const handleFall = useCallback(() => {
    setGameStats(stats => ({ ...stats, lives: Math.max(0, stats.lives - 1) }))
  }, [])

  const handleComplete = useCallback(() => {
    setGameStatus(status => (status === 'playing' ? 'won' : status))
  }, [])

  const isOver = gameStatus === 'finished' || gameStatus === 'won'

  useEffect(() => {
    if (!isOver || !user || submittedSession.current === gameSession) {
      return
    }

    submittedSession.current = gameSession

    leaderboardAPI
      .addResult({
        score,
        nickname: user.display_name || user.login,
        avatar: user.avatar,
      })
      .catch(error => {
        console.error('Не удалось отправить результат в лидерборд:', error)
      })
  }, [isOver, user, gameSession, score])

  const handleDifficultyChange = (newDifficulty: Difficulty) => {
    const settings = DIFFICULTY_SETTINGS[newDifficulty]

    setDifficulty(newDifficulty)
    setTimeLeft(settings.duration)
    setGameStats({
      lives: settings.lives,
      world: 1,
    })
  }

  const handleRetry = () => {
    dispatch(restore())
    setGameSession(prev => prev + 1)
    setTimeLeft(duration)
    setGameStats({
      lives,
      world: 1,
    })
    setGameStatus('ready')
  }

  return (
    <main className={styles.gamePage}>
      {!isOver && (
        <div className={styles.navigation}>
          <Link to={MAIN_PAGE_PATH} className={styles.backButton}>
            MAIN MENU
          </Link>

          {gameStatus === 'playing' && (
            <button
              type="button"
              className={styles.backButton}
              onClick={handleRetry}>
              RESTART
            </button>
          )}
        </div>
      )}

      <GameStats
        lives={gameStats.lives}
        world={gameStats.world}
        timeLeft={timeLeft}
      />

      <Game
        key={gameSession}
        isPlaying={gameStatus === 'playing'}
        selectedSkin={selectedSkin}
        onFall={handleFall}
        onComplete={handleComplete}
      />

      {gameStatus === 'ready' && (
        <GameStart
          difficulty={difficulty}
          onDifficultyChange={handleDifficultyChange}
          selectedSkin={selectedSkin}
          onSkinChange={setSelectedSkin}
          onStart={() => setGameStatus('playing')}
        />
      )}

      {isOver && <GameOver won={gameStatus === 'won'} onRetry={handleRetry} />}
    </main>
  )
}

export default GamePage
