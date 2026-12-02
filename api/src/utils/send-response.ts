import type { Response } from 'express';

interface SuccessPayload<T> {
  statusCode?: number;
  message: string;
  data: T;
}

export function sendResponse<T>(
  res: Response,
  { statusCode = 200, message, data }: SuccessPayload<T>
): Response {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}
