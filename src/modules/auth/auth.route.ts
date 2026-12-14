import { Router } from "express";
import { validateBody } from "../../middleware/validate.middleware.js";
import { loginSchema, signupSchema } from "./auth.validation.js";
import { loginController, signupController } from "./auth.controller.js";



const router = Router();

router.post("/signup", validateBody(signupSchema), signupController);
router.post("/login", validateBody(loginSchema), loginController);


export const authRouter = router;