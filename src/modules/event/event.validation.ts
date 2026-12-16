import { z } from "zod";

export const createEventSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().trim().min(1, "Description is required"),
  category: z.string().trim().min(1, "Category is required"),
  date: z
    .string()
    .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date"),
  location: z.string().trim().min(1, "Location is required"),
  total_seats: z
    .number()
    .int("Must be a whole number")
    .min(1, "Must be at least 1"),
  price: z.number().min(0, "Must be 0 or greater"),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;



export const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, "At least one field is required");

export type UpdateEventInput = z.infer<typeof updateEventSchema>;