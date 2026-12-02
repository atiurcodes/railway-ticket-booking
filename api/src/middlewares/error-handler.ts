import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/app-error';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
  }

  const isProduction = process.env.NODE_ENV === 'production';
  const message = isProduction
    ? 'Internal server error.'
    : err instanceof Error
      ? err.message
      : 'Unknown error.';

  if (process.env.NODE_ENV !== 'test') {
    console.error('[API Error]', err);
  }

  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message,
    },
  });
}
