import express from 'express';
import { protect, isAdmin } from '../../middlewares/authMiddleware.js';
import { createArena, updateArena, deleteArena, uploadImage } from '../../controllers/admin/arenaController.js';

const router = express.Router();

/**
 * @swagger
 * /api/admin/arenas:
 *   post:
 *     summary: Create a new arena
 *     description: Creates a new arena. Requires admin privileges.
 *     tags: [Admin Arenas]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - number
 *               - price
 *             properties:
 *               number:
 *                 type: integer
 *                 example: 301
 *               price:
 *                 type: integer
 *                 example: 250000
 *               status:
 *                 type: integer
 *                 description: "0 = available, 1 = unavailable"
 *                 example: 0
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Arena created successfully.
 *       400:
 *         description: Bad request (e.g., missing parameters).
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden (not an admin).
 *       500:
 *         description: Server error.
 */
router.post('/', protect, isAdmin, uploadImage, createArena);

/**
 * @swagger
 * /api/admin/arenas/{id}:
 *   put:
 *     summary: Update an arena
 *     description: Updates an existing arena's details. Requires admin privileges.
 *     tags: [Admin Arenas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The ID of the arena to update.
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               number:
 *                 type: integer
 *                 example: 301
 *               price:
 *                 type: integer
 *                 example: 260000
 *               status:
 *                 type: integer
 *                 description: "0 = available, 1 = unavailable"
 *                 example: 0
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Arena updated successfully.
 *       400:
 *         description: Bad request (e.g., no fields to update).
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden (not an admin).
 *       404:
 *         description: Arena not found.
 *       500:
 *         description: Server error.
 *   delete:
 *     summary: Delete an arena
 *     description: Deletes an arena. Requires admin privileges. Cannot be deleted if it has active bookings.
 *     tags: [Admin Arenas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The ID of the arena to delete.
 *     responses:
 *       200:
 *         description: Arena deleted successfully.
 *       400:
 *         description: Bad request (e.g., arena has active bookings).
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden (not an admin).
 *       404:
 *         description: Arena not found.
 *       500:
 *         description: Server error.
 */
router.route('/:id')
  .put(protect, isAdmin, uploadImage, updateArena)
  .delete(protect, isAdmin, deleteArena);

export default router;
