import { Button, Flex, Typography } from 'antd'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import UserController from '../../api/Controllers/UserController'
import { MAIN_PAGE_PATH } from '../../shared/constants/routes.constant'
import { useAppDispatch } from '../../store/hooks'
import {
  startYandexLogin,
  YANDEX_ERROR_PARAM,
  YandexOAuthError,
} from './yandexOAuth'

const loginError = 'Не удалось войти через Яндекс. Попробуйте ещё раз.'
const callbackErrors = new Map<string, string>([
  [YandexOAuthError.Canceled, 'Вход через Яндекс отменён.'],
  [YandexOAuthError.Failed, loginError],
  [
    YandexOAuthError.ProfileUnavailable,
    'Вход через Яндекс выполнен. Не удалось загрузить профиль.',
  ],
  [
    YandexOAuthError.SessionUnavailable,
    'Сессия входа через Яндекс недоступна. Войдите ещё раз.',
  ],
])

export function YandexLogin() {
  const [params, setParams] = useSearchParams()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>()
  const request = useRef<AbortController | null>(null)
  const callbackError = params.get(YANDEX_ERROR_PARAM) ?? ''
  const retryProfile = callbackError === YandexOAuthError.ProfileUnavailable

  useEffect(() => () => request.current?.abort(), [])

  const handleClick = async () => {
    if (request.current) return

    const controller = new AbortController()
    request.current = controller
    setLoading(true)
    setError(undefined)

    try {
      if (retryProfile) {
        const user = await UserController.getUser(dispatch, controller.signal, {
          allowOffline: false,
        })
        if (controller.signal.aborted) return

        if (user) {
          navigate(MAIN_PAGE_PATH, { replace: true })
        } else {
          setParams(
            { [YANDEX_ERROR_PARAM]: YandexOAuthError.SessionUnavailable },
            { replace: true }
          )
        }
      } else {
        await startYandexLogin(controller.signal)
      }
    } catch {
      if (!controller.signal.aborted && !retryProfile) setError(loginError)
    } finally {
      request.current = null
      if (!controller.signal.aborted) setLoading(false)
    }
  }

  const errorMessage = error ?? callbackErrors.get(callbackError)

  return (
    <Flex vertical gap="small">
      <Button block size="large" loading={loading} onClick={handleClick}>
        {retryProfile ? 'Повторить загрузку профиля' : 'Войти через Яндекс'}
      </Button>
      {errorMessage && !loading && (
        <Typography.Text type="danger" role="alert">
          {errorMessage}
        </Typography.Text>
      )}
    </Flex>
  )
}
