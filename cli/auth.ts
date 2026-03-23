import * as firebase from 'firebase-admin';
import * as path from 'path';

const serviceAccount = require(path.join(__dirname, '..', '..', 'config', 'firebase-config.json'));

firebase.initializeApp({
  credential: firebase.credential.cert(serviceAccount)
});

export async function login(email: string, password: string): Promise<string> {
  try {
    // This is a simplified version. In a real-world scenario, you'd use Firebase Authentication REST API
    // to authenticate users with email and password, as Firebase Admin SDK doesn't support this directly.
    const user = await firebase.auth().getUserByEmail(email);
    return user.uid;
  } catch (error) {
    console.error('Authentication failed:', error);
    throw error;
  }
}

export async function verifyToken(token: string): Promise<firebase.auth.DecodedIdToken> {
  try {
    const decodedToken = await firebase.auth().verifyIdToken(token);
    return decodedToken;
  } catch (error) {
    console.error('Token verification failed:', error);
    throw error;
  }
}
