import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import config from "../config/env.js";
import { AppError } from "../utils/AppError.js";

type Role = "attendee" | "organizer";

// গার্ড ১: token আসল কিনা দেখে
export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const header = req.headers.authorization;

  if (!header) {
    throw new AppError("Authentication token is missing", 401);
  }

  // "Bearer abc123" অথবা শুধু "abc123", দুটোই চলবে
  const token = header.startsWith("Bearer ") ? header.slice(7) : header;

  let decoded: string | jwt.JwtPayload;
  try {
    decoded = jwt.verify(token, config.jwtSecret);
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }

  if (
    typeof decoded === "string" ||
    typeof decoded.id !== "number" ||
    (decoded.role !== "attendee" && decoded.role !== "organizer")
  ) {
    throw new AppError("Invalid or expired token", 401);
  }

  req.user = { id: decoded.id, role: decoded.role };
  next();
};

// গার্ড ২: role-এর অনুমতি আছে কিনা দেখে
export const authorize =
  (...allowedRoles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError("You do not have permission to perform this action", 403);
    }
    next();
  };