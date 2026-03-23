import express from 'express';
import mongoose from 'mongoose';
import Post, { IPost } from '../models/post';
import { AuthenticatedRequest } from '../middleware/auth';

const router = express.Router();

/**
 * @swagger
 * /post/create:
 *   post:
 *     summary: Create a new post
 *     tags: [Post]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Post'
 *     responses:
 *       201:
 *         description: Post created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Post'
 *       401:
 *         description: User not authenticated
 *       500:
 *         description: Failed to create post
 */

router.post('/create', async (req: AuthenticatedRequest, res) => {
  try {
    const { content, imageData, codeSnippet } = req.body;
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    const author = req.user._id;
    const newPost = new Post({
      author,
      content,
      imageData,
      codeSnippet: codeSnippet ? {
        language: codeSnippet.language,
        code: codeSnippet.code
      } : undefined
    });
    await newPost.save();
    res.status(201).json(newPost);
  } catch (error) {
    console.error('Error creating post:', error);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

/**
 * @swagger
 * /post/{id}:
 *   put:
 *     summary: Update a post
 *     tags: [Post]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Post ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Post'
 *     responses:
 *       200:
 *         description: Post updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Post'
 *       401:
 *         description: User not authenticated
 *       404:
 *         description: Post not found or user does not have permission to update it
 *       500:
 *         description: Failed to update post
 */
router.put('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const { content, imageData, codeSnippet } = req.body;
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    const updatedPost = await Post.findOneAndUpdate(
      { _id: id, author: req.user._id },
      {
        content,
        imageData,
        codeSnippet: codeSnippet ? {
          language: codeSnippet.language,
          code: codeSnippet.code
        } : undefined,
        updatedAt: new Date()
      },
      { new: true }
    );
    if (!updatedPost) {
      return res.status(404).json({ error: 'Post not found or you do not have permission to update it' });
    }
    res.json(updatedPost);
  } catch (error) {
    console.error('Error updating post:', error);
    res.status(500).json({ error: 'Failed to update post' });
  }
});

/**
 * @swagger
 * /post/{id}:
 *   delete:
 *     summary: Delete a post
 *     tags: [Post]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Post ID
 *     responses:
 *       200:
 *         description: Post deleted successfully
 *       401:
 *         description: User not authenticated
 *       404:
 *         description: Post not found or user does not have permission to delete it
 *       500:
 *         description: Failed to delete post
 */
router.delete('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    const deletedPost = await Post.findOneAndDelete({ _id: id, author: req.user._id });
    if (!deletedPost) {
      return res.status(404).json({ error: 'Post not found or you do not have permission to delete it' });
    }
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Error deleting post:', error);
    res.status(500).json({ error: 'Failed to delete post' });
  }
});

/**
 * @swagger
 * /post/{id}:
 *   get:
 *     summary: Get a post by ID
 *     tags: [Post]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Post ID
 *     responses:
 *       200:
 *         description: Post found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Post'
 *       404:
 *         description: Post not found
 *       500:
 *         description: Failed to fetch post
 */
router.get('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const post = await Post.findById(id).populate('author', 'username');
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    res.json(post);
  } catch (error) {
    console.error('Error fetching post:', error);
    res.status(500).json({ error: 'Failed to fetch post' });
  }
});

export default router;

/**
 * @swagger
 * components:
 *   schemas:
 *     Post:
 *       type: object
 *       required:
 *         - content
 *       properties:
 *         content:
 *           type: string
 *         imageData:
 *           type: string
 *         codeSnippet:
 *           type: object
 *           properties:
 *             language:
 *               type: string
 *             code:
 *               type: string
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */
