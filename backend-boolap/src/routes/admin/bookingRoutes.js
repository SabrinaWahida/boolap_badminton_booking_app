import express from 'express';
import { protect, isAdmin } from '../../middlewares/authMiddleware.js';
import { getAllBookings, updateBooking, deleteBooking } from '../../controllers/admin/bookingController.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Admin Bookings
 *   description: Booking management for admins
 */

/**
 * @swagger
 * /api/admin/bookings:
 *   get:
 *     summary: Get all bookings
 *     description: Retrieves a list of all bookings from all users. Requires admin privileges.
 *     tags: [Admin Bookings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of all bookings.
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
 *                       arena_id:
 *                         type: integer
 *                       arena_number:
 *                         type: integer
 *                       user_id:
 *                         type: integer
 *                       user_name:
 *                         type: string
 *                       user_email:
 *                         type: string
 *                       time_from:
 *                         type: string
 *                         format: date-time
 *                       time_to:
 *                         type: string
 *                         format: date-time
 *                       grand_total:
 *                         type: integer
 *                       status:
 *                         type: integer
 *                       total_hours:
 *                         type: number
 *                 message:
 *                   type: string
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden (not an admin).
 *       500:
 *         description: Server error.
 */
router.get('/', protect, isAdmin, getAllBookings);

/**
 * @swagger
 * /api/admin/bookings/{id}:
 *   put:
 *     summary: Update a booking
 *     description: Updates a booking's arena, time, or status. Requires admin privileges.
 *     tags: [Admin Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The ID of the booking to update.
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               arena_id:
 *                 type: integer
 *                 example: 2
 *               time_from:
 *                 type: string
 *                 format: date-time
 *                 example: "2025-12-21T10:00:00"
 *               time_to:
 *                 type: string
 *                 format: date-time
 *                 example: "2025-12-21T11:00:00"
 *               status:
 *                 type: integer
 *                 description: "0=pending, 1=approved, 2=rejected"
 *                 example: 1
 *     responses:
 *       200:
 *         description: Booking updated successfully.
 *       400:
 *         description: Bad request (e.g., invalid status, no fields to update).
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden (not an admin).
 *       404:
 *         description: Booking or Arena not found.
 *       409:
 *         description: The selected time slot is not available.
 *       500:
 *         description: Server error.
 *   delete:
 *     summary: Delete a booking
 *     description: Deletes a booking. Requires admin privileges.
 *     tags: [Admin Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The ID of the booking to delete.
 *     responses:
 *       200:
 *         description: Booking deleted successfully.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden (not an admin).
 *       404:
 *         description: Booking not found.
 *       500:
 *         description: Server error.
 */
router.route('/:id')
    .put(protect, isAdmin, updateBooking)
    .delete(protect, isAdmin, deleteBooking);

export default router;
