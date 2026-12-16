import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import { validateBody } from "../../middleware/validate.middleware.js";
import { createBookingSchema } from "./booking.validation.js";
import {
  createBookingController,
  getMyBookingsController,
  cancelBookingController,
} from "./booking.controller.js";

const router = Router();


router.post("/", authenticate, validateBody(createBookingSchema), createBookingController);
router.get("/", authenticate, getMyBookingsController);
router.patch("/:id/cancel", authenticate, cancelBookingController);

export const bookingRouter = router;