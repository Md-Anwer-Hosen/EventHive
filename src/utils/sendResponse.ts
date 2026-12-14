import type { Response } from "express";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const sendResponse = <T>(
  res: Response,
  statusCode: number,
  message: string,
  data: T
): void => {
  const body: ApiResponse<T> = {
    success: true,
    message,
    data,
  };
  res.status(statusCode).json(body);
};