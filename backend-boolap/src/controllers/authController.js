import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

export const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Please provide name, email, and password.' });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    // Check if user exists
    const [existingUsers] = await connection.execute('SELECT email FROM users WHERE email = ?', [email]);
    if (existingUsers.length > 0) {
      await connection.rollback();
      connection.release();
      return res.status(400).json({ message: 'Email already in use.' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Get 'user' role id
    const [roles] = await connection.execute('SELECT id FROM roles WHERE title = ?', ['user']);
    if (roles.length === 0) {
      await connection.rollback();
      connection.release();
      return res.status(500).json({ message: "Default 'user' role not found." });
    }
    const userRoleId = roles[0].id;

    // Insert new user
    const [result] = await connection.execute(
      'INSERT INTO users (name, email, password, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW())',
      [name, email, hashedPassword]
    );
    const newUserId = result.insertId;

    // Assign role to user
    await connection.execute(
      'INSERT INTO role_user (user_id, role_id, created_at, updated_at) VALUES (?, ?, NOW(), NOW())',
      [newUserId, userRoleId]
    );
    
    // Commit transaction
    await connection.commit();

    res.status(201).json({
      data: {
        id: newUserId,
        name,
        email,
      },
      message: 'User registered successfully.',
    });

  } catch (error) {
    if (connection) await connection.rollback();
    res.status(500).json({ message: 'Server error during registration.', error: error.message });
  } finally {
    if (connection) connection.release();
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please provide email and password.' });
  }

  try {
    const [users] = await pool.execute(
      `SELECT u.id, u.name, u.email, u.password, r.title as role 
       FROM users u 
       LEFT JOIN role_user ru ON u.id = ru.user_id 
       LEFT JOIN roles r ON ru.role_id = r.id 
       WHERE u.email = ?`,
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const user = users[0];
    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role || 'user' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      message: 'Login successful.',
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login.', error: error.message });
  }
};
