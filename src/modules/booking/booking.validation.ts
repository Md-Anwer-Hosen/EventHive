import { z } from "zod";

export const createBookingSchema = z.object({
  event_id: z.number().int("Must be a whole number").min(1, "Must be at least 1"),
  tickets_booked: z.number().int("Must be a whole number").min(1, "Must be at least 1"),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;