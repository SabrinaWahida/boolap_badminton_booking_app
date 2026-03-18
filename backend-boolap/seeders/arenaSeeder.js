import pool from '../src/config/db.js';
import 'dotenv/config';

const seedArenas = async () => {
  const arenas = [
    { number: 101, price: 150000, image: 'images/arena-1.jpg', status: 0 },
    { number: 102, price: 150000, image: 'images/arena-2.jpg', status: 0 },
    { number: 201, price: 200000, image: 'images/arena-3.jpg', status: 1 },
    { number: 202, price: 200000, image: 'images/arena-4.jpg', status: 0 },
  ];

  let connection;
  try {
    connection = await pool.getConnection();
    console.log('Connected to the database.');

    // Clear existing data
    await connection.execute('SET FOREIGN_KEY_CHECKS = 0;');
    await connection.execute('TRUNCATE TABLE arenas');
    await connection.execute('SET FOREIGN_KEY_CHECKS = 1;');
    console.log('Arenas table truncated.');

    // Insert new data
    for (const arena of arenas) {
      await connection.execute(
        'INSERT INTO arenas (number, price, image, status, created_at, updated_at) VALUES (?, ?, ?, ?, NOW(), NOW())',
        [arena.number, arena.price, arena.image, arena.status]
      );
    }

    console.log(`${arenas.length} arenas have been seeded successfully.`);
  } catch (error) {
    console.error('Error seeding arenas:', error);
  } finally {
    if (connection) {
      await connection.release();
      console.log('Database connection released.');
    }
    // End the pool to allow the script to exit
    await pool.end();
  }
};

seedArenas();
