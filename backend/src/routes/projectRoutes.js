import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../config/db.js';

export const projectRouter = Router();

const schema = z.object({
  workspaceId: z.string().uuid(),
  name: z.string().min(2),
  description: z.string().optional()
});

// List projects in a workspace where current user is a member.
projectRouter.get('/workspace/:workspaceId', async (req, res) => {
  try {
    const membership = await pool.query(
      'SELECT 1 FROM workspace_members WHERE workspace_id = $1 AND user_id = $2',
      [req.params.workspaceId, req.user.id]
    );
    if (!membership.rowCount) {
      return res.status(403).json({ message: 'No access to workspace.' });
    }

    const result = await pool.query(
      'SELECT * FROM projects WHERE workspace_id = $1 ORDER BY created_at DESC',
      [req.params.workspaceId]
    );
    return res.json(result.rows);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch projects.', error: error.message });
  }
});

// Create a project inside a workspace.
projectRouter.post('/', async (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload.' });
  }

  const { workspaceId, name, description } = parsed.data;
  try {
    const membership = await pool.query(
      'SELECT 1 FROM workspace_members WHERE workspace_id = $1 AND user_id = $2',
      [workspaceId, req.user.id]
    );
    if (!membership.rowCount) {
      return res.status(403).json({ message: 'No access to workspace.' });
    }

    const result = await pool.query(
      'INSERT INTO projects (workspace_id, name, description) VALUES ($1, $2, $3) RETURNING *',
      [workspaceId, name, description || null]
    );
    return res.status(201).json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create project.', error: error.message });
  }
});
