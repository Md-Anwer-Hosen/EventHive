import { AppError } from "./AppError.js";

export const parseId = (value: string | string[] | undefined): number => {
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    throw new AppError("Invalid id", 400);
  }

  const id = Number(value);

  if (id < 1 || id > 2147483647) {
    throw new AppError("Invalid id", 400);
  }

  return id;
};