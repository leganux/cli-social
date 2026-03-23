import express from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import Message from '../models/message';
import User from '../models/user';

const router = express.Router();

/**
 * @swagger
 * /message/send/{recipientId}:
 *   post:
 *     summary: Send a message to a user
 *     tags: [Message]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: recipientId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the message recipient
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *     responses:
 *       201:
 *         description: Message sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Message'
 *       401:
 *         description: User not authenticated
 *       404:
 *         description: Recipient not found
 *       500:
 *         description: Failed to send message
 */

// Send a message
router.post('/send/:recipientId', async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const { recipientId } = req.params;
    const { content } = req.body;

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ error: 'Recipient not found' });
    }

    const newMessage = new Message({
      sender: req.user._id,
      recipient: recipientId,
      content
    });

    await newMessage.save();
    res.status(201).json(newMessage);
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// Get messages for a conversation
/**
 * @swagger
 * /message/conversation/{userId}:
 *   get:
 *     summary: Get messages for a conversation
 *     tags: [Message]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user to get conversation with
 *     responses:
 *       200:
 *         description: List of messages in the conversation
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Message'
 *       401:
 *         description: User not authenticated
 *       500:
 *         description: Failed to fetch conversation
 */
router.get('/conversation/:userId', async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const { userId } = req.params;
    const messages = await Message.find({
      $or: [
        { sender: req.user._id, recipient: userId },
        { sender: userId, recipient: req.user._id }
      ]
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    console.error('Error fetching conversation:', error);
    res.status(500).json({ error: 'Failed to fetch conversation' });
  }
});

// Mark message as read
/**
 * @swagger
 * /message/read/{messageId}:
 *   put:
 *     summary: Mark a message as read
 *     tags: [Message]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: messageId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the message to mark as read
 *     responses:
 *       200:
 *         description: Message marked as read successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Message'
 *       401:
 *         description: User not authenticated
 *       404:
 *         description: Message not found or user does not have permission
 *       500:
 *         description: Failed to mark message as read
 */
router.put('/read/:messageId', async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const { messageId } = req.params;
    const message = await Message.findOneAndUpdate(
      { _id: messageId, recipient: req.user._id },
      { read: true },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({ error: 'Message not found or you do not have permission to mark it as read' });
    }

    res.json(message);
  } catch (error) {
    console.error('Error marking message as read:', error);
    res.status(500).json({ error: 'Failed to mark message as read' });
  }
});

// Get unread message count
/**
 * @swagger
 * /message/unread/count:
 *   get:
 *     summary: Get unread message count
 *     tags: [Message]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Unread message count
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 unreadCount:
 *                   type: number
 *       401:
 *         description: User not authenticated
 *       500:
 *         description: Failed to fetch unread message count
 */
router.get('/unread/count', async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const count = await Message.countDocuments({ recipient: req.user._id, read: false });
    res.json({ unreadCount: count });
  } catch (error) {
    console.error('Error fetching unread message count:', error);
    res.status(500).json({ error: 'Failed to fetch unread message count' });
  }
});

export default router;

/**
 * @swagger
 * components:
 *   schemas:
 *     Message:
 *       type: object
 *       required:
 *         - sender
 *         - recipient
 *         - content
 *       properties:
 *         _id:
 *           type: string
 *         sender:
 *           type: string
 *         recipient:
 *           type: string
 *         content:
 *           type: string
 *         read:
 *           type: boolean
 *         createdAt:
 *           type: string
 *           format: date-time
 */
