import { pool } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";
import type { CreateBookingInput } from "./booking.validation.js";

export const createBooking = async (userId: number, input: CreateBookingInput) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

   
    const eventResult = await client.query(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [input.event_id]
    );
    const event = eventResult.rows[0];

    if (!event) {
      throw new AppError("Event not found", 404);
    }
    if (event.organizer_id === userId) {
      throw new AppError("Organizers cannot book tickets for their own events", 403);
    }
    if (new Date(event.date) <= new Date()) {
      throw new AppError("This event has already passed", 400);
    }
    if (event.available_seats < input.tickets_booked) {
      throw new AppError("Insufficient available seats for this event", 400);
    }

  
    await client.query(
      "UPDATE events SET available_seats = available_seats - $1, updated_at = NOW() WHERE id = $2",
      [input.tickets_booked, event.id]
    );

    
    const bookingResult = await client.query(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
       VALUES ($1, $2, $3::int, $4::numeric * $3::int)
       RETURNING *`,
      [event.id, userId, input.tickets_booked, event.price]
    );

    
    await client.query("COMMIT");
    return bookingResult.rows[0];
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

export const getMyBookings = async (userId: number) => {
  const result = await pool.query(
    `SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
            e.id AS event_id, e.title AS event_title,
            e.date AS event_date, e.location AS event_location
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [userId]
  );

 
  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

export const cancelBooking = async (bookingId: number, userId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

  
    const found = await client.query(
      `SELECT b.*, e.date AS event_date
       FROM bookings b
       JOIN events e ON e.id = b.event_id
       WHERE b.id = $1
       FOR UPDATE OF b`,
      [bookingId]
    );
    const booking = found.rows[0];

   
    if (!booking) {
      throw new AppError("Booking not found", 404);
    }
    if (booking.attendee_id !== userId) {
      throw new AppError("You can only cancel your own bookings", 403);
    }
    if (booking.status === "cancelled") {
      throw new AppError("Booking is already cancelled", 409);
    }
    if (new Date(booking.event_date) <= new Date()) {
      throw new AppError("Cannot cancel a booking after the event has started", 400);
    }

   
    const updated = await client.query(
      `UPDATE bookings SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [bookingId]
    );

   
    await client.query(
      "UPDATE events SET available_seats = available_seats + $1, updated_at = NOW() WHERE id = $2",
      [booking.tickets_booked, booking.event_id]
    );

    await client.query("COMMIT");
    return updated.rows[0];
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};