import pool from '../config/db.js';

export const createBooking = async (req, res) => {
  const { arena_id, time_from, time_to } = req.body;
  const user_id = req.user.id;

  if (!arena_id || !time_from || !time_to) {
    return res.status(400).json({ message: 'Please provide arena_id, time_from, and time_to.' });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    // 1. Check if arena exists and get its price
    const [arenas] = await connection.execute('SELECT price FROM arenas WHERE id = ?', [arena_id]);
    if (arenas.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'Arena not found.' });
    }
    const arenaPricePerHour = arenas[0].price;

    // FIX: Treat input as UTC directly (remove timezone conversion)
    // Client should send UTC time or you handle timezone on client side
    const utcTimeFrom = new Date(time_from + 'Z').toISOString().slice(0, 19).replace('T', ' ');
    const utcTimeTo = new Date(time_to + 'Z').toISOString().slice(0, 19).replace('T', ' ');

    // 2. Check for overlapping bookings
    const [overlappingBookings] = await connection.execute(
      `SELECT id FROM bookings 
       WHERE arena_id = ? AND status != 2 AND (
         (time_from < ? AND time_to > ?) OR 
         (time_from < ? AND time_to > ?) OR 
         (time_from >= ? AND time_to <= ?)
       )`,
      [arena_id, utcTimeTo, utcTimeFrom, utcTimeFrom, utcTimeTo, utcTimeFrom, utcTimeTo]
    );

    if (overlappingBookings.length > 0) {
      await connection.rollback();
      return res.status(409).json({ message: 'The selected time slot is not available.' });
    }

    // 3. Calculate grand_total
    const from = new Date(time_from + 'Z');
    const to = new Date(time_to + 'Z');
    const durationInHours = (to.getTime() - from.getTime()) / (1000 * 60 * 60);
    if (durationInHours <= 0) {
        await connection.rollback();
        return res.status(400).json({ message: 'End time must be after start time.' });
    }
    const grand_total = durationInHours * arenaPricePerHour;

    // 4. Insert new booking
    const [result] = await connection.execute(
      'INSERT INTO bookings (arena_id, user_id, time_from, time_to, grand_total, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 0, NOW(), NOW())',
      [arena_id, user_id, utcTimeFrom, utcTimeTo, grand_total]
    );
    const newBookingId = result.insertId;

    await connection.commit();

    res.status(201).json({
      data: {
        booking_id: newBookingId,
        arena_id,
        user_id,
        time_from,
        time_to,
        grand_total,
        status: 0,
      },
      message: 'Booking created successfully and is pending approval.',
    });

  } catch (error) {
    if (connection) await connection.rollback();
    res.status(500).json({ message: 'Server error while creating booking.', error: error.message });
  } finally {
    if (connection) connection.release();
  }
};


export const getMyBookings = async (req, res) => {
  const user_id = req.user.id;

  try {
    const [bookings] = await pool.execute(
      `SELECT b.id, b.arena_id, a.number as arena_number, b.time_from, b.time_to, b.grand_total, b.status 
       FROM bookings b
       JOIN arenas a ON b.arena_id = a.id
       WHERE b.user_id = ? 
       ORDER BY b.time_from DESC`,
      [user_id]
    );

    const bookingsWithHours = bookings.map(booking => {
      const from = new Date(booking.time_from + 'Z');
      const to = new Date(booking.time_to + 'Z');
      const total_hours = (to.getTime() - from.getTime()) / (1000 * 60 * 60);
      return { ...booking, total_hours };
    });

    res.json({
      data: bookingsWithHours,
      message: 'Your bookings retrieved successfully.',
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error while retrieving your bookings.', error: error.message });
  }
};

export const getPublicBookings = async (req, res) => {
  try {
    const [bookings] = await pool.execute(
      `SELECT b.id, b.arena_id, a.number as arena_number, b.time_from, b.time_to, b.status 
       FROM bookings b
       JOIN arenas a ON b.arena_id = a.id
       ORDER BY b.time_from DESC`
    );

    const bookingsWithHours = bookings.map(booking => {
      const from = new Date(booking.time_from + 'Z');
      const to = new Date(booking.time_to + 'Z');
      const total_hours = (to.getTime() - from.getTime()) / (1000 * 60 * 60);
      return { ...booking, total_hours };
    });

    res.json({
      data: bookingsWithHours,
      message: 'Public bookings retrieved successfully.',
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error while retrieving public bookings.', error: a.message });
  }
};
