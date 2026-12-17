import bcrypt from "bcrypt";
import { pool } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";
import type { LoginInput, SignupInput } from "./auth.validation.js";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";


import config from "../../config/env.js";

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




export const loginUser = async (input: LoginInput) => {

  const result = await pool.query(
    "SELECT id, name, email, password, role FROM users WHERE email = $1",
    [input.email]
  );
  const user = result.rows[0];


  const isPasswordCorrect = user
    ? await bcrypt.compare(input.password, user.password)
    : false;

  if (!user || !isPasswordCorrect) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = jwt.sign({ id: user.id, role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn as SignOptions["expiresIn"],
  });


  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};