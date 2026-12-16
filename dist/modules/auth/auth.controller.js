import { loginUser, signupUser } from "./auth.service.js";
import { sendResponse } from "../../utils/sendResponse.js";
export const signupController = async (req, res) => {
    const user = await signupUser(req.body);
    sendResponse(res, 201, "User registered successfully", user);
};
export const loginController = async (req, res) => {
    const data = await loginUser(req.body);
    sendResponse(res, 200, "Login successful", data);
};
