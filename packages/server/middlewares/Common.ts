import type { NextFunction, Request, Response } from 'express'
import type { z } from 'zod'

export const validateQuery = (schema: z.ZodType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query)

    if (!result.success) {
      const firstError =
        result.error.issues[0]?.message || 'Некорректные параметры запроса'
      return res.status(400).json({ reason: firstError })
    }

    res.locals.query = result.data
    return next()
  }
}

export const validateParams = (schema: z.ZodType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params)

    if (!result.success) {
      const firstError =
        result.error.issues[0]?.message || 'Некорректный параметр пути'
      return res.status(400).json({ reason: firstError })
    }

    res.locals.params = result.data
    return next()
  }
}
