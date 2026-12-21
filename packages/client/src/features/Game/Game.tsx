import type { Ref } from 'react'
import GameCanvas, {
  type GameCanvasHandle,
} from './components/GameCanvas/GameCanvas'
import type { CharacterSkin } from './constants'
import styles from './game.module.css'

interface GameProps {
  ref?: Ref<GameCanvasHandle>
  isPlaying: boolean
  selectedSkin: CharacterSkin
  onFall: () => void
  onComplete: () => void
}

const Game = ({
  ref,
  isPlaying,
  selectedSkin,
  onFall,
  onComplete,
}: GameProps) => (
  <div className={styles.game}>
    <GameCanvas
      ref={ref}
      isPlaying={isPlaying}
      selectedSkin={selectedSkin}
      onFall={onFall}
      onComplete={onComplete}
    />
  </div>
)

export default Game
