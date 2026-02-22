import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../config/db.js';

export const workspaceRouter = Router();

const workspaceSchema = z.object({ name: z.string().min(2) });

// List workspaces available to the current user.
workspaceRouter.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT w.id, w.name, w.created_at
       FROM workspaces w
       JOIN workspace_members wm ON wm.workspace_id = w.id
       WHERE wm.user_id = $1
       ORDER BY w.created_at DESC`,
      [req.user.id]
    );
    return res.json(result.rows);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch workspaces.', error: error.message });
  }
});

// Create a new workspace and auto-add the current user as owner.
workspaceRouter.post('/', async (req, res) => {
  const parsed = workspaceSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload.' });
  }

  try {
    const ws = await pool.query('INSERT INTO workspaces (owner_id, name) VALUES ($1, $2) RETURNING *', [
      req.user.id,
      parsed.data.name
    ]);
    await pool.query('INSERT INTO workspace_members (workspace_id, user_id, role) VALUES ($1, $2, $3)', [
      ws.rows[0].id,
      req.user.id,
      'owner'
    ]);
    return res.status(201).json(ws.rows[0]);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create workspace.', error: error.message });
  }
});
