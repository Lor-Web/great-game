import { BaseAPI } from '../base-api'
import { BASE_URL } from '../config'
import {
  type SignUpResponse,
  SignUpResponseSchema,
  type UserDTO,
  UserDTOSchema,
  YandexServiceIdSchema,
} from '../Schemas/user.schema'
import HTTPTransport from '../services/HTTPTransport'

export type { UserDTO } from '../Schemas/user.schema'

const httpTransport = new HTTPTransport()

export interface SignInRequest extends Record<string, unknown> {
  login: string
  password: string
}

export interface YandexSignInRequest extends Record<string, unknown> {
  code: string
  redirect_uri: string
}

export interface SignUpRequest extends Record<string, unknown> {
  first_name: string
  second_name: string
  login: string
  email: string
  password: string
  phone: string
}

export interface ProfileUpdateRequest extends Record<string, unknown> {
  first_name: string
  second_name: string
  display_name: string
  login: string
  email: string
  phone: string
}

export interface PasswordUpdateRequest extends Record<string, unknown> {
  oldPassword: string
  newPassword: string
}

class UserAPI extends BaseAPI {
  // Авторизация
  signin(data: SignInRequest, signal?: AbortSignal) {
    return httpTransport.post<void>('/auth/signin', { data, signal })
  }

  async getYandexServiceId(redirectUri: string, signal: AbortSignal) {
    const url = new URL(
      `${BASE_URL.replace(/\/+$/, '')}/oauth/yandex/service-id`
    )
    url.searchParams.set('redirect_uri', redirectUri)

    const response = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]),
    })
    if (!response.ok) {
      throw new Error('Не удалось получить ID приложения Яндекса')
    }

    const { service_id } = YandexServiceIdSchema.parse(await response.json())
    return service_id
  }

  signinWithYandex(data: YandexSignInRequest, signal?: AbortSignal) {
    return httpTransport.post<void>('/oauth/yandex', { data, signal })
  }

  // Получение текущего пользователя (после авторизации)
  getUser(signal?: AbortSignal) {
    return httpTransport.get<UserDTO>('/auth/user', {
      validate: data => UserDTOSchema.safeParse(data).success,
      signal, // передаем сигнал в запрос
    })
  }

  //Выход пользователя из приложения
  logout(signal?: AbortSignal) {
    return httpTransport.post<void>('/auth/logout', { signal })
  }

  create(data: SignUpRequest, signal?: AbortSignal) {
    return httpTransport.post<SignUpResponse>('/auth/signup', {
      data,
      signal,
      validate: data => SignUpResponseSchema.safeParse(data).success,
    })
  }

  request() {
    return httpTransport.get('/full')
  }

  // Обновление данных пользователя
  update(data: ProfileUpdateRequest) {
    return httpTransport.put<UserDTO>('/user/profile', {
      data,
      validate: data => UserDTOSchema.safeParse(data).success,
    })
  }

  // Смена пароля
  updatePassword(data: PasswordUpdateRequest) {
    return httpTransport.put<void>('/user/password', { data })
  }

  // Обновление аватара
  updateAvatar(data: FormData) {
    return httpTransport.put<UserDTO>('/user/profile/avatar', {
      data,
      validate: data => UserDTOSchema.safeParse(data).success,
    })
  }

  delete(): Promise<unknown> {
    throw new Error('ChatAPI.delete is not implemented')
  }
}

export default new UserAPI()
