import { Request, Response, NextFunction } from 'express';
import * as firebase from 'firebase-admin';

export interface AuthenticatedRequest extends Request {
  user?: {
    _id: string;
    email: string;
  };
}

export const authenticateUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split('Bearer ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decodedToken = await firebase.auth().verifyIdToken(token);
    req.user = {
      _id: decodedToken.uid,
      email: decodedToken.email || '',
    };
    next();
  } catch (error) {
    console.error('Error verifying token:', error);
    res.status(401).json({ error: 'Invalid token' });
  }
};
