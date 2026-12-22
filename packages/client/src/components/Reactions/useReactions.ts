import { useCallback, useEffect, useRef, useState } from 'react'
import { reactionApi } from '../../api/Models/reaction-api'
import type {
  ReactionSummary,
  ReactionTarget,
} from '../../api/Schemas/reaction.schema'

const MAX_REACTIONS_PER_USER = 3

export const useReactions = (target: ReactionTarget, id: number) => {
  const [reactions, setReactions] = useState<ReactionSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const requestRef = useRef<AbortController | null>(null)
  const pendingRef = useRef(false)

  const isLimitReached =
    reactions.filter(reaction => reaction.reactedByMe).length >=
    MAX_REACTIONS_PER_USER

  const loadReactions = useCallback(() => {
    requestRef.current?.abort()

    const controller = new AbortController()

    requestRef.current = controller
    pendingRef.current = false

    setReactions([])
    setError(null)
    setIsLoading(true)
    setIsUpdating(false)

    reactionApi
      .getReactions(target, id, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setReactions(data)
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError('Не удалось загрузить реакции')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      })
  }, [target, id])

  useEffect(() => {
    loadReactions()

    return () => requestRef.current?.abort()
  }, [loadReactions])

  const toggleReaction = async (code: string) => {
    const controller = requestRef.current

    if (
      !controller ||
      controller.signal.aborted ||
      pendingRef.current ||
      isLoading ||
      error
    ) {
      return
    }

    const reaction = reactions.find(item => item.code === code)

    if (!reaction?.reactedByMe && isLimitReached) {
      return
    }

    pendingRef.current = true
    setIsUpdating(true)

    try {
      if (reaction?.reactedByMe) {
        await reactionApi.deleteReaction(target, id, code)
      } else {
        await reactionApi.addReaction(target, id, code)
      }

      if (controller.signal.aborted) return

      const data = await reactionApi.getReactions(target, id, controller.signal)

      if (!controller.signal.aborted) {
        setReactions(data)
      }
    } catch {
      if (!controller.signal.aborted) {
        setError('Не удалось изменить реакцию')
      }
    } finally {
      if (!controller.signal.aborted) {
        pendingRef.current = false
        setIsUpdating(false)
      }
    }
  }

  return {
    reactions,
    isLoading,
    isUpdating,
    isLimitReached,
    error,
    toggleReaction,
    retry: loadReactions,
  }
}
