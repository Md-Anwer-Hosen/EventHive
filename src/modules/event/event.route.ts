import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware.js";
import { validateBody } from "../../middleware/validate.middleware.js";
import { createEventSchema, updateEventSchema } from "./event.validation.js";
import {
  createEventController,
  getAllEventsController,
  getEventByIdController,
  updateEventController,
  deleteEventController,
} from "./event.controller.js";

const router = Router();


router.get("/", getAllEventsController);
router.get("/:id", getEventByIdController);


router.post(
  "/",
  authenticate,
  authorize("organizer"),
  validateBody(createEventSchema),
  createEventController
);

router.patch(
  "/:id",
  authenticate,
  authorize("organizer"),
  validateBody(updateEventSchema),
  updateEventController
);

router.delete("/:id", authenticate, authorize("organizer"), deleteEventController);

export const eventRouter = router;