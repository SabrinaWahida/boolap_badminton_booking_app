import multer from 'multer';
import path from 'path';
import pool from '../../config/db.js';

// Configure multer for file storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/arenas/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

export const uploadImage = upload.single('image');

export const createArena = async (req, res) => {
  const { number, price, status } = req.body;
  const image = req.file ? req.file.path : null;

  if (!number || !price) {
    return res.status(400).json({ message: 'Please provide number and price.' });
  }

  try {
    const [result] = await pool.execute(
      'INSERT INTO arenas (number, price, image, status, created_at, updated_at) VALUES (?, ?, ?, ?, NOW(), NOW())',
      [number, price, image, status || 0]
    );
    const newArenaId = result.insertId;

    res.status(201).json({
      data: {
        id: newArenaId,
        number,
        price,
        image,
        status: status || 0,
      },
      message: 'Arena created successfully.',
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error while creating arena.', error: error.message });
  }
};

export const updateArena = async (req, res) => {
  const { id } = req.params;
  const { number, price, status } = req.body;
  const image = req.file ? req.file.path : null;

  try {
    // Check if arena exists
    const [arenas] = await pool.execute('SELECT * FROM arenas WHERE id = ?', [id]);
    if (arenas.length === 0) {
      return res.status(404).json({ message: 'Arena not found.' });
    }

    const arena = arenas[0];

    // Build the update query dynamically
    const fields = [];
    const values = [];
    
    if (number) {
      fields.push('number = ?');
      values.push(number);
    }
    if (price) {
      fields.push('price = ?');
      values.push(price);
    }
    if (status !== undefined) {
      fields.push('status = ?');
      values.push(status);
    }
    if (image) {
      fields.push('image = ?');
      values.push(image);
    }

    if (fields.length === 0) {
      return res.status(400).json({ message: 'No fields to update.' });
    }

    fields.push('updated_at = NOW()');
    values.push(id);

    const sql = `UPDATE arenas SET ${fields.join(', ')} WHERE id = ?`;

    await pool.execute(sql, values);

    res.json({
      message: `Arena ${id} updated successfully.`,
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error while updating arena.', error: error.message });
  }
};

export const deleteArena = async (req, res) => {
  const { id } = req.params;

  try {
    // Check if arena exists
    const [arenas] = await pool.execute('SELECT id FROM arenas WHERE id = ?', [id]);
    if (arenas.length === 0) {
      return res.status(404).json({ message: 'Arena not found.' });
    }

    await pool.execute('DELETE FROM arenas WHERE id = ?', [id]);

    res.json({ message: `Arena ${id} deleted successfully.` });
  } catch (error) {
    // Check for foreign key constraint error
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({ message: 'Cannot delete arena because it has active bookings.' });
    }
    res.status(500).json({ message: 'Server error while deleting arena.', error: error.message });
  }
};
