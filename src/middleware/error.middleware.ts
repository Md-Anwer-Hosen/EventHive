

import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError.js";


export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
};


export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors && { errors: err.errors }),
    });
  }


  console.error(err);
  return res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
};