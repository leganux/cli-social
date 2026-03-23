const express = require('express');
const { adminAuth } = require('../config/firebase');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Function to generate custom token
const generateCustomToken = (uid) => {
  return jwt.sign({ uid }, process.env.JWT_SECRET, { expiresIn: '30d' });
}

router.post('/register', async (req, res) => {
  const { email, password } = req.body;
  try {
    console.log(`Attempting to register user: ${email}`);
    const userRecord = await adminAuth.createUser({ email, password, emailVerified: true });
    console.log('Successfully created new user:', userRecord.uid);

    const customToken = generateCustomToken(userRecord.uid);

    res.json({ message: 'User registered successfully', token: customToken });
  } catch (error) {
    console.error('Error creating new user:', error);
    res.status(400).json({ error: error.message || 'Failed to register user' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    console.log(`Attempting to authenticate user: ${email}`);
    const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${process.env.FIREBASE_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Firebase Authentication error:', errorData);
      throw new Error(`Authentication failed: ${errorData.error.message}`);
    }

    const data = await response.json();
    console.log('Firebase Authentication successful, creating custom token');
    const customToken = generateCustomToken(data.localId);
    
    res.json({ token: customToken });
  } catch (error) {
    console.error('Authentication failed:', error);
    res.status(401).json({ error: error.message || 'Authentication failed' });
  }
});

router.post('/login-with-token', async (req, res) => {
  const { token } = req.body;
  try {
    console.log('Attempting to verify token:', token);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Token verified, decoded token:', decoded);

    // Create a new custom token
    const customToken = await adminAuth.createCustomToken(decoded.uid);
    console.log('New custom token created:', customToken);
    
    res.json({ token: customToken });
  } catch (error) {
    console.error('Authentication failed:', error);
    res.status(401).json({ error: error.message || 'Authentication failed' });
  }
});

router.get('/activate', async (req, res) => {
  const { token } = req.query;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    await adminAuth.updateUser(decoded.uid, { emailVerified: true });
    res.json({ message: 'Account activated successfully' });
  } catch (error) {
    console.error('Error activating account:', error);
    res.status(400).json({ error: 'Invalid or expired activation token' });
  }
});

module.exports = router;
