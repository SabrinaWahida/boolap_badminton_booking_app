import express from 'express';
import { getPublicBookings } from '../controllers/bookingController.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Public Bookings
 *   description: Publicly accessible booking information
 */

/**
 * @swagger
 * /api/public/bookings:
 *   get:
 *     summary: Get public bookings
 *     description: Retrieves a list of all approved bookings, accessible without authentication.
 *     tags: [Public Bookings]
 *     responses:
 *       200:
 *         description: A list of public bookings.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       arena_id:
 *                         type: integer
 *                         example: 1
 *                       arena_number:
 *                         type: integer
 *                         example: 101
 *                       time_from:
 *                         type: string
 *                         format: date-time
 *                       time_to:
 *                         type: string
 *                         format: date-time
 *                       status:
 *                         type: integer
 *                         description: "1 = approved"
 *                         example: 1
 *                       total_hours:
 *                         type: number
 *                         example: 2
 *                 message:
 *                   type: string
 *                   example: "Public bookings retrieved successfully."
 *       500:
 *         description: Server error.
 */
router.get('/', getPublicBookings);

export default router;
