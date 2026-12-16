import { z } from 'zod'
//Выполняем проверки через пакет zod

//Схема для успешной регистрации (сервер возвращает только id)
export const SignUpResponseSchema = z.object({
  id: z.number(),
})
export type SignUpResponse = z.infer<typeof SignUpResponseSchema>

export const YandexServiceIdSchema = z.object({
  service_id: z.string().min(1),
})
export type YandexServiceId = z.infer<typeof YandexServiceIdSchema>

// основной объект пользователя
export const UserDTOSchema = z.object({
  id: z.number(),
  first_name: z.string().nullish(),
  second_name: z.string().nullish(),
  display_name: z.string().nullish(),
  login: z.string(),
  email: z.string().email().nullish(),
  phone: z.string().nullish(),
  avatar: z.string().nullish(),
})
export type UserDTO = z.infer<typeof UserDTOSchema>
