import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../config/db.js';

export const taskRouter = Router();

const taskSchema = z.object({
  workspaceId: z.string().uuid(),
  pageId: z.string().uuid().optional().nullable(),
  name: z.string().min(1),
  description: z.string().optional(),
  dueDate: z.string().optional().nullable(),
  status: z.enum(['to-do', 'done']).default('to-do')
});

// List tasks by workspace for the dedicated tasks view.
taskRouter.get('/workspace/:workspaceId', async (req, res) => {
  try {
    const allowed = await pool.query(
      'SELECT 1 FROM workspace_members WHERE workspace_id = $1 AND user_id = $2',
      [req.params.workspaceId, req.user.id]
    );
    if (!allowed.rowCount) {
      return res.status(403).json({ message: 'No access to workspace.' });
    }

    const tasks = await pool.query(
      'SELECT * FROM tasks WHERE workspace_id = $1 ORDER BY due_date NULLS LAST, created_at DESC',
      [req.params.workspaceId]
    );
    return res.json(tasks.rows);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch tasks.', error: error.message });
  }
});

// Create new task with name, description, due date, and status.
taskRouter.post('/', async (req, res) => {
  const parsed = taskSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload.' });
  }

  const { workspaceId, pageId, name, description, dueDate, status } = parsed.data;
  try {
    const allowed = await pool.query(
      'SELECT 1 FROM workspace_members WHERE workspace_id = $1 AND user_id = $2',
      [workspaceId, req.user.id]
    );
    if (!allowed.rowCount) {
      return res.status(403).json({ message: 'No access to workspace.' });
    }

    const result = await pool.query(
      'INSERT INTO tasks (workspace_id, page_id, name, description, due_date, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [workspaceId, pageId || null, name, description || null, dueDate || null, status]
    );
    return res.status(201).json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create task.', error: error.message });
  }
});

// Update task status/details.
taskRouter.put('/:taskId', async (req, res) => {
  const updateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  dueDate: z.string().nullable().optional(),
  status: z.enum(['to-do', 'done']).optional()
});
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload.' });
  }

  try {
    const current = await pool.query('SELECT * FROM tasks WHERE id = $1', [req.params.taskId]);
    if (!current.rowCount) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const access = await pool.query(
      'SELECT 1 FROM workspace_members WHERE workspace_id = $1 AND user_id = $2',
      [current.rows[0].workspace_id, req.user.id]
    );
    if (!access.rowCount) {
      return res.status(403).json({ message: 'No access to task.' });
    }

    const next = {
      name: parsed.data.name ?? current.rows[0].name,
      description: parsed.data.description ?? current.rows[0].description,
      dueDate: parsed.data.dueDate ?? current.rows[0].due_date,
      status: parsed.data.status ?? current.rows[0].status
    };
    const result = await pool.query(
      `UPDATE tasks
       SET name = $1, description = $2, due_date = $3, status = $4
       WHERE id = $5
       RETURNING *`,
      [next.name, next.description, next.dueDate, next.status, req.params.taskId]
    );
    return res.json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update task.', error: error.message });
  }
});
