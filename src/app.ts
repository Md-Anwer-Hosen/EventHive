

import express, { type Application, type Request, type Response } from "express";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware.js";
import { authRouter } from "./modules/auth/auth.route.js";

const app: Application = express();

app.use(express.json());


app.get("/",(req:Request, res:Response)=>
{
  res.send("This is root route")
})

app.use("/api/v1/auth", authRouter);




app.use(notFoundHandler);  // সব route এর পরে
app.use(errorHandler); 




export default app;