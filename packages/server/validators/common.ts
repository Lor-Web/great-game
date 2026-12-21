import { z } from 'zod'

const emptyToUndefined = (val: unknown) =>
  val === '' || val === null ? undefined : val

// Фабрика или схема для положительного целого числа (> 0)
export const createPositiveIntSchema = (max?: number) => {
  let numberSchema = z.coerce
    .number('Значение должно быть числом')
    .int('Значение должно быть целым числом')
    .positive('Значение должно быть больше 0')

  if (max !== undefined) {
    numberSchema = numberSchema.max(max, `Значение не должно превышать ${max}`)
  }

  return z.preprocess(emptyToUndefined, numberSchema)
}

export const positiveIntSchema = createPositiveIntSchema()

// Неотрицательное целое число (>= 0) — для offset
export const nonNegativeIntSchema = z.preprocess(
  emptyToUndefined,
  z.coerce
    .number('Значение должно быть числом')
    .int('Значение должно быть целым числом')
    .nonnegative('Значение не может быть отрицательным')
)
