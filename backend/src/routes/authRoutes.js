import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { comparePassword, createToken, hashPassword } from '../utils/auth.js';
import { requireAuth } from '../middleware/auth.js';

export const authRouter = Router();

const signupSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

// Register a new user and create a default workspace.
authRouter.post('/signup', async (req, res) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload.', errors: parsed.error.flatten() });
  }

  const { name, email, password } = parsed.data;
  try {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rowCount) {
      return res.status(409).json({ message: 'Email already in use.' });
    }

    const passwordHash = await hashPassword(password);
    const userResult = await pool.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
      [name, email, passwordHash]
    );

    const user = userResult.rows[0];
    const wsResult = await pool.query(
      'INSERT INTO workspaces (owner_id, name) VALUES ($1, $2) RETURNING id',
      [user.id, `${name}'s Workspace`]
    );

    await pool.query('INSERT INTO workspace_members (workspace_id, user_id, role) VALUES ($1, $2, $3)', [
      wsResult.rows[0].id,
      user.id,
      'owner'
    ]);

    return res.status(201).json({ token: createToken(user), user });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to sign up.', error: error.message });
  }
});

// Login user and return JWT token.
authRouter.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload.', errors: parsed.error.flatten() });
  }

  const { email, password } = parsed.data;
  try {
    const result = await pool.query('SELECT id, name, email, password_hash FROM users WHERE email = $1', [email]);
    if (!result.rowCount) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const user = result.rows[0];
    const valid = await comparePassword(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    return res.json({
      token: createToken(user),
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to login.', error: error.message });
  }
});

// Get currently authenticated user profile.
authRouter.get('/me', requireAuth, async (req, res) => {
  try {
    const result = await pool.query('SELECT id, name, email FROM users WHERE id = $1', [req.user.id]);
    return res.json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch profile.', error: error.message });
  }
});
