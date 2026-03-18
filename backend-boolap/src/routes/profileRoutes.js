import express from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import { getMyProfile, updateMyProfile } from '../controllers/profileController.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Profile
 *   description: User's own profile management
 */

/**
 * @swagger
 * /api/profile:
 *   get:
 *     summary: Get user's own profile
 *     description: Retrieves the profile of the currently authenticated user.
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile data.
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
 *                       example: "John Doe"
 *                     email:
 *                       type: string
 *                       example: "john.doe@example.com"
 *                     role:
 *                       type: string
 *                       example: "user"
 *                 message:
 *                   type: string
 *                   example: "Profile retrieved successfully."
 *       401:
 *         description: Unauthorized.
 *       404:
 *         description: User not found.
 *       500:
 *         description: Server error.
 *   put:
 *     summary: Update user's own profile
 *     description: Updates the name or email of the currently authenticated user.
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "My New Name"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "my.new.email@example.com"
 *     responses:
 *       200:
 *         description: Profile updated successfully.
 *       400:
 *         description: Bad request (e.g., no fields to update).
 *       401:
 *         description: Unauthorized.
 *       409:
 *         description: Email already in use.
 *       500:
 *         description: Server error.
 */
router.route('/')
    .get(protect, getMyProfile)
    .put(protect, updateMyProfile);

export default router;
