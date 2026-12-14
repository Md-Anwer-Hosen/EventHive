import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware.js";
import { validateBody } from "../../middleware/validate.middleware.js";
import { createEventSchema } from "./event.validation.js";
import { createEventController } from "./event.controller.js";

const router = Router();

router.post(
  "/",
  authenticate,
  authorize("organizer"),
  validateBody(createEventSchema),
  createEventController
);

export const eventRouter = router;