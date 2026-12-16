import type { Request, Response } from "express";
import { createBooking, getMyBookings, cancelBooking } from "./booking.service.js";
import { sendResponse } from "../../utils/sendResponse.js";
import { AppError } from "../../utils/AppError.js";
import { parseId } from "../../utils/parseId.js";

export const createBookingController = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const booking = await createBooking(req.user.id, req.body);
  sendResponse(res, 201, "Tickets booked successfully", booking);
};

export const getMyBookingsController = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const bookings = await getMyBookings(req.user.id);
  sendResponse(res, 200, "Bookings retrieved successfully", bookings);
};

export const cancelBookingController = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const id = parseId(req.params.id);
  const booking = await cancelBooking(id, req.user.id);
  sendResponse(res, 200, "Booking cancelled successfully", booking);
};