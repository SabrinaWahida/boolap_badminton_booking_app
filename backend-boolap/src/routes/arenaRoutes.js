import express from 'express';
import { getAllArenas, getArenaSchedule } from '../controllers/arenaController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

/**
 * @swagger
 * /api/arenas:
 *   get:
 *     summary: Get all arenas
 *     description: Retrieve a list of all available arenas.
 *     tags: [Arenas]
 *     responses:
 *       200:
 *         description: A list of arenas.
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
 *                       number:
 *                         type: integer
 *                         example: 101
 *                       price:
 *                         type: integer
 *                         example: 150000
 *                       image:
 *                         type: string
 *                         example: "path/to/image.jpg"
 *                       status:
 *                         type: integer
 *                         description: "0 = available, 1 = unavailable"
 *                         example: 0
 *                 message:
 *                   type: string
 *                   example: "Arenas retrieved successfully."
 *       500:
 *         description: Server error.
 */
router.get('/', getAllArenas);

/**
 * @swagger
 * /api/arenas/{id}/schedule:
 *   get:
 *     summary: Get arena schedule
 *     description: Retrieve the booking schedule for a specific arena.
 *     tags: [Arenas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The ID of the arena.
 *     responses:
 *       200:
 *         description: A list of bookings for the arena.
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
 *                       user_id:
 *                         type: integer
 *                         example: 2
 *                       time_from:
 *                         type: string
 *                         format: date-time
 *                         example: "2025-12-12T10:00:00.000Z"
 *                       time_to:
 *                         type: string
 *                         format: date-time
 *                         example: "2025-12-12T12:00:00.000Z"
 *                       status:
 *                         type: integer
 *                         description: "0 = pending, 1 = approved"
 *                         example: 0
 *                 message:
 *                   type: string
 *                   example: "Schedule for arena 1 retrieved successfully."
 *       404:
 *         description: Arena not found.
 *       500:
 *         description: Server error.
 */
router.get('/:id/schedule', getArenaSchedule);

export default router;
