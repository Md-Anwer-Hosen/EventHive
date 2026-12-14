import { Router } from "express";
import { validateBody } from "../../middleware/validate.middleware.js";
import { signupSchema } from "./auth.validation.js";
import { signupController } from "./auth.controller.js";


const router = Router();

router.post("/signup", validateBody(signupSchema), signupController);


export const authRouter = router;