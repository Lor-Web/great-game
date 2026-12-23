import { Button, Popover, Space, Spin } from 'antd'
import type { EmojiClickData } from 'emoji-picker-react'
import { lazy, Suspense, useState } from 'react'
import type { ReactionTarget } from '../../api/Schemas/reaction.schema'
import { useReactions } from './useReactions'

const EmojiPicker = lazy(() => import('emoji-picker-react'))

interface ReactionsProps {
  target: ReactionTarget
  id: number
}

const getEmoji = (code: string) => {
  try {
    return String.fromCodePoint(
      ...code.split('-').map(part => Number.parseInt(part, 16))
    )
  } catch {
    return '❔'
  }
}

export const Reactions = ({ target, id }: ReactionsProps) => {
  const [isPickerOpen, setIsPickerOpen] = useState(false)

  const {
    reactions,
    isLoading,
    isUpdating,
    isLimitReached,
    error,
    toggleReaction,
    retry,
  } = useReactions(target, id)

  const isDisabled = isLoading || isUpdating || Boolean(error)

  const handleEmojiClick = (emoji: EmojiClickData) => {
    setIsPickerOpen(false)
    void toggleReaction(emoji.unified)
  }

  return (
    <Space size={4} wrap>
      {reactions.map(reaction => (
        <Button
          key={reaction.code}
          size="small"
          type={reaction.reactedByMe ? 'primary' : 'default'}
          aria-pressed={reaction.reactedByMe}
          disabled={isDisabled || (isLimitReached && !reaction.reactedByMe)}
          onClick={() => toggleReaction(reaction.code)}>
          {getEmoji(reaction.code)} {reaction.count}
        </Button>
      ))}

      <Popover
        trigger="click"
        open={isPickerOpen}
        onOpenChange={setIsPickerOpen}
        content={
          <div>
            {isPickerOpen && (
              <Suspense fallback={<Spin />}>
                <EmojiPicker
                  onEmojiClick={handleEmojiClick}
                  width={320}
                  height={370}
                />
              </Suspense>
            )}
          </div>
        }>
        <Button
          size="small"
          disabled={isDisabled || isLimitReached}
          title={isLimitReached ? 'Максимум 3 реакции' : 'Добавить реакцию'}
          aria-label="Добавить реакцию">
          😊 +
        </Button>
      </Popover>

      {isLoading && <Spin size="small" />}

      {error && (
        <Space size={4}>
          <span role="alert">{error}</span>

          <Button size="small" onClick={retry}>
            Повторить
          </Button>
        </Space>
      )}
    </Space>
  )
}
