import type { NextFunction, Request, Response } from 'express'

export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  req.headers.cookie

  // if (!cookie) {
  //     return res.status(401).json({ reason: 'Cookie is missing' })
  // }

  // todo проветить куку на валидность через authService

  res.locals.user = { id: '123' } // todo заменить на актуального пользователя после проверки user data

  return next()
}
