import pool from '../../config/db.js';

export const getAllBookings = async (req, res) => {
  try {
    const [bookings] = await pool.execute(
      `SELECT 
        b.id, b.arena_id, a.number as arena_number, 
        b.user_id, u.name as user_name, u.email as user_email,
        b.time_from, b.time_to, b.grand_total, b.status 
       FROM bookings b
       JOIN arenas a ON b.arena_id = a.id
       JOIN users u ON b.user_id = u.id
       ORDER BY b.created_at DESC`
    );

    const bookingsWithHours = bookings.map(booking => {
      const from = new Date(booking.time_from + 'Z');
      const to = new Date(booking.time_to + 'Z');
      const total_hours = (to.getTime() - from.getTime()) / (1000 * 60 * 60);
      return { ...booking, total_hours };
    });

    res.json({
      data: bookingsWithHours,
      message: 'All bookings retrieved successfully.',
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error while retrieving bookings.', error: error.message });
  }
};

export const updateBooking = async (req, res) => {
  const { id } = req.params;
  const { arena_id, time_from, time_to, status } = req.body;

  if (status !== undefined && ![0, 1, 2].includes(Number(status))) {
    return res.status(400).json({ message: 'Invalid status provided. Must be 0 (pending), 1 (approved), or 2 (rejected).' });
  }

  if (!arena_id && !time_from && !time_to && status === undefined) {
    return res.status(400).json({ message: 'Please provide at least one field to update.' });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [bookings] = await connection.execute('SELECT * FROM bookings WHERE id = ?', [id]);
    if (bookings.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'Booking not found.' });
    }
    const currentBooking = bookings[0];

    const newArenaId = arena_id || currentBooking.arena_id;
    // FIX: Treat input as UTC directly (same as createBooking)
    const newTimeFrom = time_from ? new Date(time_from + 'Z').toISOString().slice(0, 19).replace('T', ' ') : currentBooking.time_from;
    const newTimeTo = time_to ? new Date(time_to + 'Z').toISOString().slice(0, 19).replace('T', ' ') : currentBooking.time_to;

    // Re-validate for overlapping bookings if time or arena is changed
    if (arena_id || time_from || time_to) {
      const [overlappingBookings] = await connection.execute(
        `SELECT id FROM bookings 
         WHERE arena_id = ? AND id != ? AND status != 2 AND (
           (time_from < ? AND time_to > ?) OR 
           (time_from < ? AND time_to > ?) OR 
           (time_from >= ? AND time_to <= ?)
         )`,
        [newArenaId, id, newTimeTo, newTimeFrom, newTimeFrom, newTimeTo, newTimeFrom, newTimeTo]
      );

      if (overlappingBookings.length > 0) {
        await connection.rollback();
        return res.status(409).json({ message: 'The selected time slot is not available.' });
      }
    }

    const updateFields = [];
    const updateValues = [];

    // Recalculate grand_total if necessary
    if (arena_id || time_from || time_to) {
        const [arenas] = await connection.execute('SELECT price FROM arenas WHERE id = ?', [newArenaId]);
        if (arenas.length === 0) {
            await connection.rollback();
            return res.status(404).json({ message: 'Arena not found.' });
        }
        const arenaPricePerHour = arenas[0].price;
        
        // FIX: Add 'Z' when calculating duration for consistency
        const from = new Date(time_from ? time_from + 'Z' : currentBooking.time_from + 'Z');
        const to = new Date(time_to ? time_to + 'Z' : currentBooking.time_to + 'Z');
        const durationInHours = (to.getTime() - from.getTime()) / (1000 * 60 * 60);
        if (durationInHours <= 0) {
            await connection.rollback();
            return res.status(400).json({ message: 'End time must be after start time.' });
        }
        const grand_total = durationInHours * arenaPricePerHour;
        updateFields.push('grand_total = ?');
        updateValues.push(grand_total);
    }
    
    if (arena_id) {
        updateFields.push('arena_id = ?');
        updateValues.push(arena_id);
    }
    if (time_from) {
        updateFields.push('time_from = ?');
        updateValues.push(newTimeFrom);
    }
    if (time_to) {
        updateFields.push('time_to = ?');
        updateValues.push(newTimeTo);
    }
    if (status !== undefined) {
        updateFields.push('status = ?');
        updateValues.push(status);
    }

    const bookingUpdateQuery = `UPDATE bookings SET ${updateFields.join(', ')}, updated_at = NOW() WHERE id = ?`;
    await connection.execute(bookingUpdateQuery, [...updateValues, id]);

    await connection.commit();

    res.json({
      message: `Booking ${id} updated successfully.`,
    });

  } catch (error) {
    if (connection) await connection.rollback();
    res.status(500).json({ message: 'Server error while updating booking.', error: error.message });
  } finally {
    if (connection) connection.release();
  }
};


export const deleteBooking = async (req, res) => {
  const { id } = req.params;

  try {
    // Check if booking exists
    const [bookings] = await pool.execute('SELECT id FROM bookings WHERE id = ?', [id]);
    if (bookings.length === 0) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    await pool.execute('DELETE FROM bookings WHERE id = ?', [id]);

    res.json({ message: `Booking ${id} deleted successfully.` });
  } catch (error) {
    res.status(500).json({ message: 'Server error while deleting booking.', error: error.message });
  }
};
