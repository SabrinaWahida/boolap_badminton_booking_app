import express from 'express';
import { createBooking } from '../controllers/bookingController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Bookings
 *   description: Booking management
 */

/**
 * @swagger
 * /api/bookings:
 *   post:
 *     summary: Create a new booking
 *     description: Creates a new booking for an arena. Requires authentication. The booking will be in a 'pending' state until approved by an admin.
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - arena_id
 *               - time_from
 *               - time_to
 *             properties:
 *               arena_id:
 *                 type: integer
 *                 example: 1
 *               time_from:
 *                 type: string
 *                 format: date-time
 *                 example: "2025-12-20T14:00:00"
 *               time_to:
 *                 type: string
 *                 format: date-time
 *                 example: "2025-12-20T16:00:00"
 *     responses:
 *       201:
 *         description: Booking created successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     booking_id:
 *                       type: integer
 *                       example: 1
 *                     arena_id:
 *                       type: integer
 *                       example: 1
 *                     user_id:
 *                       type: integer
 *                       example: 2
 *                     time_from:
 *                       type: string
 *                       format: date-time
 *                     time_to:
 *                       type: string
 *                       format: date-time
 *                     grand_total:
 *                       type: integer
 *                       example: 300000
 *                     status:
 *                       type: integer
 *                       description: "0 = pending"
 *                       example: 0
 *                 message:
 *                   type: string
 *                   example: "Booking created successfully and is pending approval."
 *       400:
 *         description: Bad request (e.g., missing parameters, invalid time range).
 *       401:
 *         description: Unauthorized, token is missing or invalid.
 *       404:
 *         description: Arena not found.
 *       409:
 *         description: The selected time slot is not available.
 *       500:
 *         description: Server error.
 */
router.post('/', protect, createBooking);

export default router;
