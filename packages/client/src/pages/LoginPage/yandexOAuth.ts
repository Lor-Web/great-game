import { type LoaderFunctionArgs, replace } from 'react-router-dom'
import UserController from '../../api/Controllers/UserController'
import UserAPI from '../../api/Models/user-api'
import {
  LOGIN_PAGE_PATH,
  MAIN_PAGE_PATH,
  YANDEX_OAUTH_CALLBACK_PATH,
} from '../../shared/constants/routes.constant'
import { getClientStore } from '../../store'

const STATE_KEY = 'yandex_oauth_state'
const YANDEX_AUTHORIZE_URL = 'https://oauth.yandex.ru/authorize'
export const YANDEX_ERROR_PARAM = 'yandex_error'

export enum YandexOAuthError {
  Canceled = 'canceled',
  Failed = 'failed',
  ProfileUnavailable = 'profile_unavailable',
  SessionUnavailable = 'session_unavailable',
}

export async function startYandexLogin(signal: AbortSignal) {
  const redirectUri = new URL(
    YANDEX_OAUTH_CALLBACK_PATH,
    window.location.origin
  )
  const serviceId = await UserAPI.getYandexServiceId(redirectUri.href, signal)
  if (signal.aborted) return

  const stateBytes = window.crypto.getRandomValues(new Uint8Array(16))
  const state = Array.from(stateBytes, byte =>
    byte.toString(16).padStart(2, '0')
  ).join('')
  const authorizeUrl = new URL(YANDEX_AUTHORIZE_URL)
  authorizeUrl.search = new URLSearchParams({
    response_type: 'code',
    client_id: serviceId,
    redirect_uri: redirectUri.href,
    state,
  }).toString()

  window.sessionStorage.setItem(STATE_KEY, state)
  window.location.assign(authorizeUrl.href)
}

export async function yandexOAuthCallback({ request }: LoaderFunctionArgs) {
  if (typeof window === 'undefined') return null

  const callbackUrl = new URL(request.url)
  const params = callbackUrl.searchParams
  const state = params.get('state')
  const code = params.get('code')
  const backToLogin = (error: YandexOAuthError) =>
    replace(`${LOGIN_PAGE_PATH}?${YANDEX_ERROR_PARAM}=${error}`)

  const store = getClientStore()
  if (!store) return backToLogin(YandexOAuthError.Failed)

  try {
    if (!state || state !== window.sessionStorage.getItem(STATE_KEY)) {
      return backToLogin(YandexOAuthError.Failed)
    }

    window.sessionStorage.removeItem(STATE_KEY)
    if (params.get('error') === 'access_denied') {
      return backToLogin(YandexOAuthError.Canceled)
    }
    if (!code || params.has('error')) {
      return backToLogin(YandexOAuthError.Failed)
    }

    const redirectUri = new URL(YANDEX_OAUTH_CALLBACK_PATH, callbackUrl.origin)
    const sessionCreated = await UserController.createYandexSession(
      { code, redirect_uri: redirectUri.href },
      request.signal
    )
    if (!sessionCreated) return backToLogin(YandexOAuthError.SessionUnavailable)
  } catch {
    return backToLogin(YandexOAuthError.Failed)
  }

  try {
    const user = await UserController.getUser(store.dispatch, request.signal, {
      allowOffline: false,
    })
    return user
      ? replace(MAIN_PAGE_PATH)
      : backToLogin(YandexOAuthError.SessionUnavailable)
  } catch {
    return backToLogin(YandexOAuthError.ProfileUnavailable)
  }
}

// Повторяем loader в браузере, где доступен sessionStorage с OAuth state.
yandexOAuthCallback.hydrate = true
