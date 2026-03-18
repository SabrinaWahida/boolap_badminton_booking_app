import express from 'express';
import { getMyBookings } from '../controllers/bookingController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

/**
 * @swagger
 * /api/my-bookings:
 *   get:
 *     summary: Get user's booking history
 *     description: Retrieve the booking history for the currently authenticated user.
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of the user's bookings.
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
 *                       grand_total:
 *                         type: integer
 *                         example: 300000
 *                       status:
 *                         type: integer
 *                         description: "0=pending, 1=approved, 2=rejected"
 *                         example: 0
 *                       total_hours:
 *                         type: number
 *                         example: 2
 *                 message:
 *                   type: string
 *                   example: "Your bookings retrieved successfully."
 *       401:
 *         description: Unauthorized, token is missing or invalid.
 *       500:
 *         description: Server error.
 */
router.get('/', protect, getMyBookings);

export default router;
