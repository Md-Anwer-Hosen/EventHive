import type { Request, Response } from "express";
import { signupUser } from "./auth.service.js";
import { sendResponse } from "../../utils/sendResponse.js";

export const signupController = async (req: Request, res: Response): Promise<void> => {
  const user = await signupUser(req.body);
  sendResponse(res, 201, "User registered successfully", user);
};