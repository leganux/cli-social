import express from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import User from '../models/user';
import Friendship from '../models/friendship';

const router = express.Router();

/**
 * @swagger
 * /friendship/request/{userId}:
 *   post:
 *     summary: Send a friend request
 *     tags: [Friendship]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user to send a friend request to
 *     responses:
 *       201:
 *         description: Friend request sent successfully
 *       401:
 *         description: User not authenticated
 *       500:
 *         description: Failed to send friend request
 */

// Send friend request
router.post('/request/:userId', async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const { userId } = req.params;
    const friendship = new Friendship({
      user: req.user._id,
      friend: userId,
      status: 'pending'
    });

    await friendship.save();
    res.status(201).json({ message: 'Friend request sent successfully' });
  } catch (error) {
    console.error('Error sending friend request:', error);
    res.status(500).json({ error: 'Failed to send friend request' });
  }
});

// Accept friend request
/**
 * @swagger
 * /friendship/accept/{friendshipId}:
 *   put:
 *     summary: Accept a friend request
 *     tags: [Friendship]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: friendshipId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the friendship to accept
 *     responses:
 *       200:
 *         description: Friend request accepted successfully
 *       401:
 *         description: User not authenticated
 *       404:
 *         description: Friend request not found or already processed
 *       500:
 *         description: Failed to accept friend request
 */
router.put('/accept/:friendshipId', async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const { friendshipId } = req.params;
    const friendship = await Friendship.findOneAndUpdate(
      { _id: friendshipId, friend: req.user._id, status: 'pending' },
      { status: 'accepted' },
      { new: true }
    );

    if (!friendship) {
      return res.status(404).json({ error: 'Friend request not found or already processed' });
    }

    // Update both users' friends lists
    await User.findByIdAndUpdate(friendship.user, { $addToSet: { friends: friendship.friend } });
    await User.findByIdAndUpdate(friendship.friend, { $addToSet: { friends: friendship.user } });

    res.json({ message: 'Friend request accepted successfully' });
  } catch (error) {
    console.error('Error accepting friend request:', error);
    res.status(500).json({ error: 'Failed to accept friend request' });
  }
});

// Reject friend request
/**
 * @swagger
 * /friendship/reject/{friendshipId}:
 *   put:
 *     summary: Reject a friend request
 *     tags: [Friendship]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: friendshipId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the friendship to reject
 *     responses:
 *       200:
 *         description: Friend request rejected successfully
 *       401:
 *         description: User not authenticated
 *       404:
 *         description: Friend request not found or already processed
 *       500:
 *         description: Failed to reject friend request
 */
router.put('/reject/:friendshipId', async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const { friendshipId } = req.params;
    const friendship = await Friendship.findOneAndUpdate(
      { _id: friendshipId, friend: req.user._id, status: 'pending' },
      { status: 'rejected' },
      { new: true }
    );

    if (!friendship) {
      return res.status(404).json({ error: 'Friend request not found or already processed' });
    }

    res.json({ message: 'Friend request rejected successfully' });
  } catch (error) {
    console.error('Error rejecting friend request:', error);
    res.status(500).json({ error: 'Failed to reject friend request' });
  }
});

// Unfriend
/**
 * @swagger
 * /friendship/unfriend/{userId}:
 *   delete:
 *     summary: Unfriend a user
 *     tags: [Friendship]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user to unfriend
 *     responses:
 *       200:
 *         description: Unfriended successfully
 *       401:
 *         description: User not authenticated
 *       500:
 *         description: Failed to unfriend
 */
router.delete('/unfriend/:userId', async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const { userId } = req.params;
    await Friendship.findOneAndDelete({
      $or: [
        { user: req.user._id, friend: userId },
        { user: userId, friend: req.user._id }
      ],
      status: 'accepted'
    });

    // Remove from both users' friends lists
    await User.findByIdAndUpdate(req.user._id, { $pull: { friends: userId } });
    await User.findByIdAndUpdate(userId, { $pull: { friends: req.user._id } });

    res.json({ message: 'Unfriended successfully' });
  } catch (error) {
    console.error('Error unfriending:', error);
    res.status(500).json({ error: 'Failed to unfriend' });
  }
});

// Get friend requests
/**
 * @swagger
 * /friendship/requests:
 *   get:
 *     summary: Get friend requests
 *     tags: [Friendship]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of friend requests
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Friendship'
 *       401:
 *         description: User not authenticated
 *       500:
 *         description: Failed to fetch friend requests
 */
router.get('/requests', async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const friendRequests = await Friendship.find({ friend: req.user._id, status: 'pending' })
      .populate('user', 'username name')
      .exec();

    res.json(friendRequests);
  } catch (error) {
    console.error('Error fetching friend requests:', error);
    res.status(500).json({ error: 'Failed to fetch friend requests' });
  }
});

export default router;

/**
 * @swagger
 * components:
 *   schemas:
 *     Friendship:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         user:
 *           $ref: '#/components/schemas/User'
 *         friend:
 *           $ref: '#/components/schemas/User'
 *         status:
 *           type: string
 *           enum: [pending, accepted, rejected]
 */
