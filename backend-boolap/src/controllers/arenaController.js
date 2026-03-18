import pool from '../config/db.js';

export const getAllArenas = async (req, res) => {
  try {
    const [arenas] = await pool.execute('SELECT id, number, price, image, status FROM arenas ORDER BY number ASC');

    res.json({
      data: arenas,
      message: 'Arenas retrieved successfully.',
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error while retrieving arenas.', error: error.message });
  }
};

export const getArenaSchedule = async (req, res) => {
  const { id } = req.params;

  try {
    // Check if arena exists
    const [arenas] = await pool.execute('SELECT id FROM arenas WHERE id = ?', [id]);
    if (arenas.length === 0) {
      return res.status(404).json({ message: 'Arena not found.' });
    }

    // Get bookings for the specific arena
    const [bookings] = await pool.execute(
      'SELECT id, user_id, time_from, time_to, status FROM bookings WHERE arena_id = ? AND status != 2', // status 2 = rejected
      [id]
    );

    res.json({
      data: bookings,
      message: `Schedule for arena ${id} retrieved successfully.`,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error while retrieving arena schedule.', error: error.message });
  }
};
