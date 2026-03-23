import express from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import Post from '../models/post';
import User from '../models/user';

const router = express.Router();

/**
 * @swagger
 * /feed:
 *   get:
 *     summary: Get user's feed
 *     tags: [Feed]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User's feed posts
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Post'
 *       401:
 *         description: User not authenticated
 *       404:
 *         description: User not found
 *       500:
 *         description: Failed to fetch feed
 */

// Get user's feed
router.get('/', async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const friendIds = user.friends;
    const followingIds = user.following;

    const feedPosts = await Post.find({
      author: { $in: [...friendIds, ...followingIds, req.user._id] }
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('author', 'username name');

    res.json(feedPosts);
  } catch (error) {
    console.error('Error fetching feed:', error);
    res.status(500).json({ error: 'Failed to fetch feed' });
  }
});

// Get user's timeline (their own posts)
/**
 * @swagger
 * /feed/timeline:
 *   get:
 *     summary: Get user's timeline (their own posts)
 *     tags: [Feed]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User's timeline posts
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Post'
 *       401:
 *         description: User not authenticated
 *       500:
 *         description: Failed to fetch timeline
 */
router.get('/timeline', async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const timelinePosts = await Post.find({ author: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('author', 'username name');

    res.json(timelinePosts);
  } catch (error) {
    console.error('Error fetching timeline:', error);
    res.status(500).json({ error: 'Failed to fetch timeline' });
  }
});

// Get user's feed with pagination
/**
 * @swagger
 * /feed/page/{page}:
 *   get:
 *     summary: Get user's feed with pagination
 *     tags: [Feed]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: page
 *         required: true
 *         schema:
 *           type: integer
 *         description: Page number for pagination
 *     responses:
 *       200:
 *         description: Paginated user's feed posts
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Post'
 *       401:
 *         description: User not authenticated
 *       404:
 *         description: User not found
 *       500:
 *         description: Failed to fetch paginated feed
 */
router.get('/page/:page', async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const page = parseInt(req.params.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const friendIds = user.friends;
    const followingIds = user.following;

    const feedPosts = await Post.find({
      author: { $in: [...friendIds, ...followingIds, req.user._id] }
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', 'username name');

    res.json(feedPosts);
  } catch (error) {
    console.error('Error fetching paginated feed:', error);
    res.status(500).json({ error: 'Failed to fetch paginated feed' });
  }
});

export default router;
