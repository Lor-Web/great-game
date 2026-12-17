import { message } from 'antd'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import leaderboardAPI from '../../api/Models/leaderboard-api'
import type { GameCanvasHandle } from '../../features/Game/components/GameCanvas/GameCanvas'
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
type SubmissionStatus = 'idle' | 'sending' | 'success' | 'error'

export const GamePage = () => {
  const dispatch = useDispatch()
  const user = useAppSelector(state => state.user.user)
  const score = useAppSelector(state => state.game.score)
  const submittedSessions = useRef(new Set<number>())
  const pendingSessions = useRef(new Set<number>())
  const gamePageRef = useRef<HTMLElement>(null)
  const gameRef = useRef<GameCanvasHandle>(null)
  const [messageApi, contextHolder] = message.useMessage({
    getContainer: () => gamePageRef.current ?? document.body,
  })
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isFullscreenSupported, setIsFullscreenSupported] = useState(false)
  const [isFullscreenPending, setIsFullscreenPending] = useState(false)
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [selectedSkin, setSelectedSkin] = useState<CharacterSkin>(
    SpriteId.Knight
  )
  const { lives, duration } = DIFFICULTY_SETTINGS[difficulty]
  const [gameStatus, setGameStatus] = useState<GameStatus>('ready')
  const [timeLeft, setTimeLeft] = useState<number>(duration)
  const [gameSession, setGameSession] = useState(0)
  const [submissionStatus, setSubmissionStatus] =
    useState<SubmissionStatus>('idle')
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

  useEffect(() => {
    setIsFullscreenSupported(Boolean(document.fullscreenEnabled))
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === gamePageRef.current)
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
    }
  }, [])

  const handleFall = useCallback(() => {
    setGameStats(stats => ({ ...stats, lives: Math.max(0, stats.lives - 1) }))
  }, [])

  const handleComplete = useCallback(() => {
    setGameStatus(status => (status === 'playing' ? 'won' : status))
  }, [])

  const handleStart = useCallback(() => {
    setGameStatus('playing')
  }, [])

  const isOver = gameStatus === 'finished' || gameStatus === 'won'

  const submitResult = useCallback(async () => {
    if (
      !user ||
      submittedSessions.current.has(gameSession) ||
      pendingSessions.current.has(gameSession)
    ) {
      return
    }

    pendingSessions.current.add(gameSession)
    setSubmissionStatus('sending')

    try {
      await leaderboardAPI.addResult({
        score,
        nickname: user.display_name || user.login,
        avatar: user.avatar,
      })

      submittedSessions.current.add(gameSession)
      setSubmissionStatus('success')
    } catch (error) {
      console.error('Не удалось отправить результат в лидерборд:', error)
      setSubmissionStatus('error')
    } finally {
      pendingSessions.current.delete(gameSession)
    }
  }, [user, score, gameSession])

  useEffect(() => {
    if (isOver) {
      void submitResult()
    }
  }, [isOver, submitResult])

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
    setSubmissionStatus('idle')
  }

  const handleFullscreen = async () => {
    if (isFullscreenPending) {
      return
    }

    setIsFullscreenPending(true)

    try {
      if (document.fullscreenElement === gamePageRef.current) {
        await document.exitFullscreen()
      } else {
        await gamePageRef.current?.requestFullscreen()
      }
    } catch (error) {
      console.error('Fullscreen error:', error)
      messageApi.error('Failed to switch fullscreen mode')
    } finally {
      setIsFullscreenPending(false)
      gameRef.current?.focus()
    }
  }

  return (
    <main ref={gamePageRef} className={styles.gamePage}>
      {contextHolder}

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

      {isFullscreenSupported && (
        <button
          type="button"
          className={`${styles.backButton} ${styles.fullscreenButton}`}
          onClick={handleFullscreen}
          disabled={isFullscreenPending}>
          {isFullscreen ? 'EXIT FULLSCREEN' : 'FULLSCREEN'}
        </button>
      )}

      <GameStats
        lives={gameStats.lives}
        world={gameStats.world}
        timeLeft={timeLeft}
      />

      <Game
        ref={gameRef}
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
          onStart={handleStart}
        />
      )}

      {isOver && (
        <GameOver
          won={gameStatus === 'won'}
          onRetry={handleRetry}
          submissionStatus={submissionStatus}
          onSubmitAgain={submitResult}
        />
      )}
    </main>
  )
}

export default GamePage
