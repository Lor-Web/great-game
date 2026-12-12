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
}

export async function startYandexLogin(signal: AbortSignal) {
  const redirectUri = new URL(
    YANDEX_OAUTH_CALLBACK_PATH,
    window.location.origin
  )
  const serviceId = await UserAPI.getYandexServiceId(redirectUri.href, signal)
  if (signal.aborted) return

  const state = window.crypto.randomUUID()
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
  const callbackUrl = new URL(request.url)
  const params = callbackUrl.searchParams
  const state = params.get('state')
  const code = params.get('code')
  const failed = `${LOGIN_PAGE_PATH}?${YANDEX_ERROR_PARAM}=${YandexOAuthError.Failed}`

  try {
    if (!state || state !== window.sessionStorage.getItem(STATE_KEY)) {
      return replace(failed)
    }

    window.sessionStorage.removeItem(STATE_KEY)
    if (params.get('error') === 'access_denied') {
      return replace(
        `${LOGIN_PAGE_PATH}?${YANDEX_ERROR_PARAM}=${YandexOAuthError.Canceled}`
      )
    }
    if (!code || params.has('error')) return replace(failed)

    const store = getClientStore()
    if (!store) return replace(failed)

    const redirectUri = new URL(YANDEX_OAUTH_CALLBACK_PATH, callbackUrl.origin)
    const user = await UserController.signinWithYandex(
      { code, redirect_uri: redirectUri.href },
      store.dispatch,
      request.signal
    )

    return replace(user ? MAIN_PAGE_PATH : failed)
  } catch {
    return replace(failed)
  }
}
