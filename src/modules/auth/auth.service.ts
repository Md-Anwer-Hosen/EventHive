import bcrypt from "bcrypt";
import { pool } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";
import type { SignupInput } from "./auth.validation.js";

export const signupUser = async (input: SignupInput) => {

  const existing = await pool.query("SELECT id FROM users WHERE email = $1", [input.email]);
  
  if (existing.rows.length > 0) {
    throw new AppError("Email already registered", 409);
  }

  
  const hashedPassword = await bcrypt.hash(input.password, 10);


  try {
    const result = await pool.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at, updated_at`,
      [input.name, input.email, hashedPassword, input.role]
    );
    return result.rows[0];
  } catch (err) {
  
    if ((err as { code?: string }).code === "23505") {
      throw new AppError("Email already registered", 409);
    }
    throw err;
  }
};