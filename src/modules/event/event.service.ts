
import { pool } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";
import type { CreateEventInput, UpdateEventInput } from "./event.validation.js";

export const createEvent = async (input: CreateEventInput, organizerId: number) => {
  const result = await pool.query(
    `INSERT INTO events
       (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [
      input.title,
      input.description,
      input.category,
      input.date,
      input.location,
      input.total_seats,
      input.price,
      organizerId,
    ]
  );

  return result.rows[0];
};


export const getAllEvents = async (search?: string) => {
  if (search) {
    const result = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`]
    );
    return result.rows;
  }


  const result = await pool.query("SELECT * FROM events ORDER BY created_at DESC");
  return result.rows;
};


export const getEventById = async (id: number) => {

  const eventResult = await pool.query("SELECT * FROM events WHERE id = $1", [id]);
  const event = eventResult.rows[0];

  if (!event) {
    throw new AppError("Event not found", 404);
  }


  const userResult = await pool.query(
    "SELECT id, name, email FROM users WHERE id = $1",
    [event.organizer_id]
  );


  return { ...event, organizer: userResult.rows[0] };
};


const updatableFields = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "price",
] as const;

export const updateEvent = async (id: number, userId: number, input: UpdateEventInput) => {

  const eventResult = await pool.query("SELECT * FROM events WHERE id = $1", [id]);
  const event = eventResult.rows[0];

  if (!event) {
    throw new AppError("Event not found", 404);
  }
  if (event.organizer_id !== userId) {
    throw new AppError("You can only update your own events", 403);
  }

 
  const columns: string[] = [];
  const values: unknown[] = [];

  for (const field of updatableFields) {
    const value = input[field];
    if (value !== undefined) {
      values.push(value);
      columns.push(`${field} = $${values.length}`);
    }
  }

  if (input.total_seats !== undefined) {
    const soldResult = await pool.query(
      `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'`,
      [id]
    );
    const sold: number = soldResult.rows[0].sold;
    const newAvailable = input.total_seats - sold;

    if (newAvailable < 0) {
      throw new AppError("total_seats cannot be lower than tickets already sold", 400);
    }

    values.push(newAvailable);
    columns.push(`available_seats = $${values.length}`);
  }

 
  values.push(id);
  const result = await pool.query(
    `UPDATE events
     SET ${columns.join(", ")}, updated_at = NOW()
     WHERE id = $${values.length}
     RETURNING *`,
    values
  );

  return result.rows[0];
};

export const deleteEvent = async (id: number, userId: number): Promise<void> => {
  const eventResult = await pool.query("SELECT * FROM events WHERE id = $1", [id]);
  const event = eventResult.rows[0];

  if (!event) {
    throw new AppError("Event not found", 404);
  }
  if (event.organizer_id !== userId) {
    throw new AppError("You can only delete your own events", 403);
  }

  const confirmedResult = await pool.query(
    `SELECT COUNT(*)::int AS count
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [id]
  );

  if (confirmedResult.rows[0].count > 0) {
    throw new AppError("Cannot delete an event that has confirmed bookings", 400);
  }

  await pool.query("DELETE FROM events WHERE id = $1", [id]);
};