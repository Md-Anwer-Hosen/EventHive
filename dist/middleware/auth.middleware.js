import jwt from "jsonwebtoken";
import config from "../config/env.js";
import { AppError } from "../utils/AppError.js";
export const authenticate = (req, _res, next) => {
    const header = req.headers.authorization;
    if (!header) {
        throw new AppError("Authentication token is missing", 401);
    }
    const token = header.startsWith("Bearer ") ? header.slice(7) : header;
    let decoded;
    try {
        decoded = jwt.verify(token, config.jwtSecret);
    }
    catch {
        throw new AppError("Invalid or expired token", 401);
    }
    if (typeof decoded === "string" ||
        typeof decoded.id !== "number" ||
        (decoded.role !== "attendee" && decoded.role !== "organizer")) {
        throw new AppError("Invalid or expired token", 401);
    }
    req.user = { id: decoded.id, role: decoded.role };
    next();
};
export const authorize = (...allowedRoles) => (req, _res, next) => {
    if (!req.user) {
        throw new AppError("Authentication required", 401);
    }
    if (!allowedRoles.includes(req.user.role)) {
        throw new AppError("You do not have permission to perform this action", 403);
    }
    next();
};
