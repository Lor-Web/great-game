import { Button, Flex, Typography } from 'antd'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  startYandexLogin,
  YANDEX_ERROR_PARAM,
  YandexOAuthError,
} from './yandexOAuth'

const loginError = 'Не удалось войти через Яндекс. Попробуйте ещё раз.'

export function YandexLogin() {
  const [params] = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>()
  const request = useRef<AbortController | null>(null)

  useEffect(() => () => request.current?.abort(), [])

  const handleLogin = async () => {
    if (request.current) return

    const controller = new AbortController()
    request.current = controller
    setLoading(true)
    setError(undefined)

    try {
      await startYandexLogin(controller.signal)
    } catch {
      if (!controller.signal.aborted) setError(loginError)
    } finally {
      request.current = null
      if (!controller.signal.aborted) setLoading(false)
    }
  }

  const callbackError = params.get(YANDEX_ERROR_PARAM)
  const errorMessage =
    error ??
    (callbackError === YandexOAuthError.Canceled
      ? 'Вход через Яндекс отменён.'
      : undefined) ??
    (callbackError === YandexOAuthError.Failed ? loginError : undefined)

  return (
    <Flex vertical gap="small">
      <Button block size="large" loading={loading} onClick={handleLogin}>
        Войти через Яндекс
      </Button>
      {errorMessage && !loading && (
        <Typography.Text type="danger" role="alert">
          {errorMessage}
        </Typography.Text>
      )}
    </Flex>
  )
}
