import pool from '../config/db.js';

export const getMyProfile = async (req, res) => {
    const userId = req.user.id;

    try {
        const [users] = await pool.execute(
            `SELECT u.id, u.name, u.email, r.title as role
             FROM users u
             LEFT JOIN role_user ru ON u.id = ru.user_id
             LEFT JOIN roles r ON ru.role_id = r.id
             WHERE u.id = ?`,
            [userId]
        );
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found.' });
        }

        res.json({
            data: users[0],
            message: 'Profile retrieved successfully.',
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error while retrieving profile.', error: error.message });
    }
};

export const updateMyProfile = async (req, res) => {
  const userId = req.user.id;
  const { name, email } = req.body;

  if (!name && !email) {
    return res.status(400).json({ message: 'Please provide name or email to update.' });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [users] = await connection.execute('SELECT name, email FROM users WHERE id = ?', [userId]);
    const user = users[0];

    // If email is being updated, check if the new email is already in use by another user
    if (email && email !== user.email) {
      const [existingEmails] = await connection.execute('SELECT id FROM users WHERE email = ? AND id != ?', [email, userId]);
      if (existingEmails.length > 0) {
        await connection.rollback();
        return res.status(409).json({ message: 'Email already in use by another account.' });
      }
    }

    const newName = name || user.name;
    const newEmail = email || user.email;

    await connection.execute(
      'UPDATE users SET name = ?, email = ?, updated_at = NOW() WHERE id = ?',
      [newName, newEmail, userId]
    );

    await connection.commit();

    res.json({
      data: {
        id: userId,
        name: newName,
        email: newEmail,
      },
      message: 'Your profile has been updated successfully.',
    });

  } catch (error) {
    if (connection) await connection.rollback();
    res.status(500).json({ message: 'Server error while updating your profile.', error: error.message });
  } finally {
    if (connection) connection.release();
  }
};
