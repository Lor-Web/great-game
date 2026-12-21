import type { NextFunction, Request, Response } from 'express'
import type { ZodSchema } from 'zod'

export const validateBody = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body)

    if (!result.success) {
      const firstErrorMessage =
        result.error.issues[0]?.message || 'Некорректные данные запроса'
      return res.status(400).json({ reason: firstErrorMessage })
    }

    req.body = result.data
    return next()
  }
}
