import type { Request, Response } from "express";
import { loginUser, signupUser } from "./auth.service.js";
import { sendResponse } from "../../utils/sendResponse.js";



export const signupController = async (req: Request, res: Response): Promise<void> => {
  const user = await signupUser(req.body);
  sendResponse(res, 201, "User registered successfully", user);
};



export const loginController = async (req: Request, res: Response): Promise<void> => {
  const data = await loginUser(req.body);
  sendResponse(res, 200, "Login successful", data);
};


