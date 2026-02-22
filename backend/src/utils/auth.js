import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

// Hash a plaintext password before storing it.
export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

// Compare submitted password with hash from database.
export async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}

// Generate signed JWT used by frontend for authenticated API calls.
export function createToken(user) {
  return jwt.sign({ id: user.id, email: user.email, name: user.name }, env.jwtSecret, {
    expiresIn: '7d'
  });
}
