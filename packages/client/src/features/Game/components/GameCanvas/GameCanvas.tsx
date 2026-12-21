import { type Ref, useImperativeHandle } from 'react'
import type { CharacterSkin } from '../../constants'
import { GAME_HEIGHT, GAME_WIDTH } from '../../constants'
import { useGameCanvas } from '../../hooks/useGameCanvas'
import styles from './game-canvas.module.css'

export interface GameCanvasHandle {
  focus: () => void
}

interface GameCanvasProps {
  ref?: Ref<GameCanvasHandle>
  isPlaying: boolean
  selectedSkin: CharacterSkin
  onFall: () => void
  onComplete: () => void
}

const GameCanvas = ({
  ref,
  isPlaying,
  selectedSkin,
  onFall,
  onComplete,
}: GameCanvasProps) => {
  const canvasRef = useGameCanvas(isPlaying, selectedSkin, onFall, onComplete)

  useImperativeHandle(
    ref,
    () => ({
      focus: () => {
        if (isPlaying) {
          canvasRef.current?.focus()
        }
      },
    }),
    [isPlaying, canvasRef]
  )

  return (
    <canvas
      ref={canvasRef}
      className={styles.canvas}
      width={GAME_WIDTH}
      height={GAME_HEIGHT}
      tabIndex={0}
      aria-label="Игровое поле игры">
      Для отображения игры необходим браузер с поддержкой Canvas 2D.
    </canvas>
  )
}

export default GameCanvas
