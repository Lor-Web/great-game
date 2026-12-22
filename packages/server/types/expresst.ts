import type { Request, Response } from 'express'

export type ExpressRequestModeledType<
  TBody = unknown,
  TParams extends Record<string, string> = Record<string, string>,
  TQuery = Record<string, unknown>,
> = Request<TParams, unknown, TBody, TQuery>

export type ExpressResponseModeledType<TResBody = unknown> = Response<
  TResBody | { reason: string }
>
