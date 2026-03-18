import pool from '../../config/db.js';
import bcrypt from 'bcrypt';

export const getAllUsers = async (req, res) => {
  try {
    const [users] = await pool.execute(
      `SELECT u.id, u.name, u.email, r.title as role 
       FROM users u
       LEFT JOIN role_user ru ON u.id = ru.user_id
       LEFT JOIN roles r ON ru.role_id = r.id
       ORDER BY u.created_at DESC`
    );

    res.json({
      data: users,
      message: 'All users retrieved successfully.',
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error while retrieving users.', error: error.message });
  }
};

export const updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, email, password, role } = req.body;

  if (!name && !email && !password && !role) {
    return res.status(400).json({ message: 'Please provide at least one field to update (name, email, password, or role).' });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    // Check if user exists
    const [users] = await connection.execute('SELECT id, name, email FROM users WHERE id = ?', [id]);
    if (users.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'User not found.' });
    }

    const user = users[0];
    const updateFields = [];
    const updateValues = [];

    if (name && name !== user.name) {
      updateFields.push('name = ?');
      updateValues.push(name);
    }

    if (email && email !== user.email) {
      const [existingEmails] = await connection.execute('SELECT id FROM users WHERE email = ? AND id != ?', [email, id]);
      if (existingEmails.length > 0) {
        await connection.rollback();
        return res.status(409).json({ message: 'Email already in use by another account.' });
      }
      updateFields.push('email = ?');
      updateValues.push(email);
    }

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updateFields.push('password = ?');
      updateValues.push(hashedPassword);
    }

    if (updateFields.length > 0) {
      const userUpdateQuery = `UPDATE users SET ${updateFields.join(', ')}, updated_at = NOW() WHERE id = ?`;
      await connection.execute(userUpdateQuery, [...updateValues, id]);
    }

    if (role) {
      const [roles] = await connection.execute('SELECT id FROM roles WHERE title = ?', [role]);
      if (roles.length === 0) {
        await connection.rollback();
        return res.status(400).json({ message: `Role '${role}' not found.` });
      }
      const newRoleId = roles[0].id;

      // Update role in role_user table
      await connection.execute('UPDATE role_user SET role_id = ?, updated_at = NOW() WHERE user_id = ?', [newRoleId, id]);
    }

    await connection.commit();

    // Fetch updated user data to return
    const [updatedUsers] = await connection.execute(
      `SELECT u.id, u.name, u.email, r.title as role 
       FROM users u 
       LEFT JOIN role_user ru ON u.id = ru.user_id 
       LEFT JOIN roles r ON ru.role_id = r.id 
       WHERE u.id = ?`,
      [id]
    );

    res.json({
      data: updatedUsers[0],
      message: `User ${id} updated successfully.`,
    });

  } catch (error) {
    if (connection) await connection.rollback();
    res.status(500).json({ message: 'Server error while updating user.', error: error.message });
  } finally {
    if (connection) connection.release();
  }
};

export const deleteUser = async (req, res) => {
  const { id } = req.params;

  // Prevent admin from deleting themselves
  if (Number(id) === req.user.id) {
    return res.status(400).json({ message: 'You cannot delete your own admin account.' });
  }

  try {
    // Check if user exists
    const [users] = await pool.execute('SELECT id FROM users WHERE id = ?', [id]);
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // We need to delete from `role_user` first, then `users`
    await pool.execute('DELETE FROM role_user WHERE user_id = ?', [id]);
    await pool.execute('DELETE FROM users WHERE id = ?', [id]);

    res.json({ message: `User ${id} deleted successfully.` });
  } catch (error) {
    // Check for foreign key constraint error (e.g., user has bookings)
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({ message: 'Cannot delete user because they have active bookings.' });
    }
    res.status(500).json({ message: 'Server error while deleting user.', error: error.message });
  }
};

export const addUser = async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: 'Please provide name, email, password, and role.' });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [existingUsers] = await connection.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUsers.length > 0) {
      await connection.rollback();
      return res.status(409).json({ message: 'Email is already in use.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await connection.execute(
      'INSERT INTO users (name, email, password, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW())',
      [name, email, hashedPassword]
    );
    const newUserId = result.insertId;

    const [roles] = await connection.execute('SELECT id FROM roles WHERE title = ?', [role]);
    if (roles.length === 0) {
      await connection.rollback();
      return res.status(400).json({ message: `Role '${role}' not found.` });
    }
    const roleId = roles[0].id;

    await connection.execute(
      'INSERT INTO role_user (user_id, role_id, created_at, updated_at) VALUES (?, ?, NOW(), NOW())',
      [newUserId, roleId]
    );

    await connection.commit();

    const [newUsers] = await connection.execute(
      `SELECT u.id, u.name, u.email, r.title as role 
       FROM users u 
       LEFT JOIN role_user ru ON u.id = ru.user_id 
       LEFT JOIN roles r ON ru.role_id = r.id 
       WHERE u.id = ?`,
      [newUserId]
    );

    res.status(201).json({
      data: newUsers[0],
      message: 'User created successfully.',
    });

  } catch (error) {
    if (connection) await connection.rollback();
    res.status(500).json({ message: 'Server error while creating user.', error: error.message });
  } finally {
    if (connection) connection.release();
  }
};
