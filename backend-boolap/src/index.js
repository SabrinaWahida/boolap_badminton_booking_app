
import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './swaggerConfig.js';
import authRoutes from './routes/authRoutes.js';
import arenaRoutes from './routes/arenaRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import myBookingsRoutes from './routes/myBookingsRoutes.js';
import adminArenaRoutes from './routes/admin/arenaRoutes.js';
import adminBookingRoutes from './routes/admin/bookingRoutes.js';
import adminUserRoutes from './routes/admin/userRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import publicBookingRoutes from './routes/publicBookingRoutes.js';

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use('/uploads', express.static('uploads'));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/arenas', arenaRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/my-bookings', myBookingsRoutes);
app.use('/api/admin/arenas', adminArenaRoutes);
app.use('/api/admin/bookings', adminBookingRoutes);
app.use('/api/admin/users', adminUserRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/public/bookings', publicBookingRoutes);

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/', (req, res) => {
  res.send('Boolap backend is running!');
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
  console.log(`API docs available at http://localhost:${port}/api-docs`);
});
