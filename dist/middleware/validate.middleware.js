import { AppError } from "../utils/AppError.js";
export const validateBody = (schema) => (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
        const errors = result.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
        }));
        throw new AppError("Validation Error", 400, errors);
    }
    req.body = result.data;
    next();
};
