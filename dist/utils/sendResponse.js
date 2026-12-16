export const sendResponse = (res, statusCode, message, data) => {
    const body = {
        success: true,
        message,
        data,
    };
    res.status(statusCode).json(body);
};
