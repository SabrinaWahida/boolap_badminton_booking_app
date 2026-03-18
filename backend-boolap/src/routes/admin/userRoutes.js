import express from 'express';
import { protect, isAdmin } from '../../middlewares/authMiddleware.js';
import { getAllUsers, updateUser, deleteUser, addUser } from '../../controllers/admin/userController.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Admin Users
 *   description: User management for admins
 */

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     summary: Get all users
 *     description: Retrieves a list of all users. Requires admin privileges.
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of all users.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden (not an admin).
 *       500:
 *         description: Server error.
 *   post:
 *     summary: Add a new user
 *     description: Creates a new user with a specified role. Requires admin privileges.
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *               - role
 *             properties:
 *               name:
 *                 type: string
 *                 example: "John Doe"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "john.doe@example.com"
 *               password:
 *                 type: string
 *                 format: password
 *                 example: "securePassword123"
 *               role:
 *                 type: string
 *                 enum: [user, admin]
 *                 example: "user"
 *     responses:
 *       201:
 *         description: User created successfully.
 *       400:
 *         description: Bad request (e.g., missing fields, invalid role).
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden (not an admin).
 *       409:
 *         description: Email already in use.
 *       500:
 *         description: Server error.
 */
router.route('/')
    .get(protect, isAdmin, getAllUsers)
    .post(protect, isAdmin, addUser);

/**
 * @swagger
 * /api/admin/users/{id}:
 *   put:
 *     summary: Update a user's profile
 *     description: Updates a user's name or email. Requires admin privileges.
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The ID of the user to update.
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "New User Name"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "new.email@example.com"
 *               password:
 *                 type: string
 *                 format: password
 *                 example: "newSecurePassword123"
 *               role:
 *                 type: string
 *                 enum: [user, admin]
 *                 example: "admin"
 *     responses:
 *       200:
 *         description: User updated successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     name:
 *                       type: string
 *                       example: "New User Name"
 *                     email:
 *                       type: string
 *                       format: email
 *                       example: "new.email@example.com"
 *                     role:
 *                       type: string
 *                       example: "admin"
 *                 message:
 *                   type: string
 *                   example: "User 1 updated successfully."
 *       400:
 *         description: Bad request (e.g., no fields to update, invalid role).
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden (not an admin).
 *       404:
 *         description: User not found.
 *       409:
 *         description: Email already in use.
 *       500:
 *         description: Server error.
 *   delete:
 *     summary: Delete a user
 *     description: Deletes a user. Requires admin privileges. Cannot be deleted if they have active bookings.
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The ID of the user to delete.
 *     responses:
 *       200:
 *         description: User deleted successfully.
 *       400:
 *         description: Bad request (e.g., deleting own account, or user has bookings).
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden (not an admin).
 *       404:
 *         description: User not found.
 *       500:
 *         description: Server error.
 */
router.route('/:id')
    .put(protect, isAdmin, updateUser)
    .delete(protect, isAdmin, deleteUser);

export default router;
