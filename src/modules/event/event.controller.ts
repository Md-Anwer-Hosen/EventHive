import type { Request, Response } from "express";
import { createEvent, deleteEvent, getAllEvents, getEventById, updateEvent } from "./event.service.js";
import { sendResponse } from "../../utils/sendResponse.js";
import { AppError } from "../../utils/AppError.js";
import { parseId } from "../../utils/parseId.js";

export const createEventController = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const event = await createEvent(req.body, req.user.id);
  sendResponse(res, 201, "Event created successfully", event);
};

export const getAllEventsController = async (req: Request, res: Response): Promise<void> => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : undefined;

  const events = await getAllEvents(search);
  sendResponse(res, 200, "Events retrieved successfully", events);
};

export const getEventByIdController = async (req: Request, res: Response): Promise<void> => {
  const id = parseId(req.params.id);

  const event = await getEventById(id);
  sendResponse(res, 200, "Event retrieved successfully", event);
};


export const updateEventController = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const id = parseId(req.params.id);
  const event = await updateEvent(id, req.user.id, req.body);
  sendResponse(res, 200, "Event updated successfully", event);
};

export const deleteEventController = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const id = parseId(req.params.id);
  await deleteEvent(id, req.user.id);
  sendResponse(res, 200, "Event deleted successfully", null);
};