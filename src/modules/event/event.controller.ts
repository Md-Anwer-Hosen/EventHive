import type { Request, Response } from "express";
import { createEvent } from "./event.service.js";
import { sendResponse } from "../../utils/sendResponse.js";
import { AppError } from "../../utils/AppError.js";

export const createEventController = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const event = await createEvent(req.body, req.user.id);
  sendResponse(res, 201, "Event created successfully", event);
};