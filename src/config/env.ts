// src/config/index.ts

import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env") });

const config = {
  port: Number(process.env.PORT) || 3000,
  connectionString: process.env.DATABASE_URL as string,

};

export default config;