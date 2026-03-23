import express from 'express';
import mongoose from 'mongoose';
import swaggerUi from 'swagger-ui-express';
import redoc from 'redoc-express';
import cors from 'cors';
import morgan from 'morgan';
import { connectToDatabase } from './db';
import authRoutes from './routes/auth';
import profileRoutes from './routes/profile';
import postRoutes from './routes/post';
import friendshipRoutes from './routes/friendship';
import messageRoutes from './routes/message';
import feedRoutes from './routes/feed';
import { authenticateUser } from './middleware/auth';
import swaggerSpec from './swagger';

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Connect to MongoDB
console.log('MONGODB_URI:', process.env.MONGODB_URI);
connectToDatabase().catch((error) => {
  console.error('Failed to connect to MongoDB:', error);
  process.exit(1);
});

// Routes
app.use('/auth', authRoutes);
app.use('/profile', authenticateUser, profileRoutes);
app.use('/post', authenticateUser, postRoutes);
app.use('/friendship', authenticateUser, friendshipRoutes);
app.use('/message', authenticateUser, messageRoutes);
app.use('/feed', authenticateUser, feedRoutes);

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Redoc
app.use('/redoc', redoc({
  title: 'CliMax API Documentation',
  specUrl: '/api-docs-json'
}));

app.get('/api-docs-json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
  console.log(`Swagger UI available at http://localhost:${port}/api-docs`);
  console.log(`Redoc available at http://localhost:${port}/redoc`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  try {
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Error during graceful shutdown:', error);
    process.exit(1);
  }
});
