import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../config/db.js';

export const pageRouter = Router();

const pageSchema = z.object({ projectId: z.string().uuid(), title: z.string().min(1), icon: z.string().optional() });
const blockSchema = z.object({
  type: z.enum(['text', 'checklist', 'task_table']),
  content: z.record(z.any())
});

// Get pages by project for sidebar navigation.
pageRouter.get('/project/:projectId', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.* FROM pages p
       JOIN projects pr ON pr.id = p.project_id
       JOIN workspace_members wm ON wm.workspace_id = pr.workspace_id
       WHERE p.project_id = $1 AND wm.user_id = $2
       ORDER BY p.updated_at DESC`,
      [req.params.projectId, req.user.id]
    );
    return res.json(result.rows);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch pages.', error: error.message });
  }
});

// Create a page in a project.
pageRouter.post('/', async (req, res) => {
  const parsed = pageSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload.' });
  }

  const { projectId, title, icon } = parsed.data;
  try {
    const result = await pool.query(
      `INSERT INTO pages (project_id, title, icon)
       SELECT $1, $2, $3
       FROM projects pr JOIN workspace_members wm ON wm.workspace_id = pr.workspace_id
       WHERE pr.id = $1 AND wm.user_id = $4
       RETURNING *`,
      [projectId, title, icon || null, req.user.id]
    );

    if (!result.rowCount) {
      return res.status(403).json({ message: 'No access to project.' });
    }
    return res.status(201).json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create page.', error: error.message });
  }
});

// Get a page and all ordered blocks for editor view.
pageRouter.get('/:pageId', async (req, res) => {
  try {
    const page = await pool.query(
      `SELECT p.* FROM pages p
       JOIN projects pr ON pr.id = p.project_id
       JOIN workspace_members wm ON wm.workspace_id = pr.workspace_id
       WHERE p.id = $1 AND wm.user_id = $2`,
      [req.params.pageId, req.user.id]
    );

    if (!page.rowCount) {
      return res.status(404).json({ message: 'Page not found.' });
    }

    const blocks = await pool.query('SELECT * FROM page_blocks WHERE page_id = $1 ORDER BY position ASC', [
      req.params.pageId
    ]);
    return res.json({ ...page.rows[0], blocks: blocks.rows });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch page.', error: error.message });
  }
});

// Add a block to a page.
pageRouter.post('/:pageId/blocks', async (req, res) => {
  const parsed = blockSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload.' });
  }

  try {
    const access = await pool.query(
      `SELECT p.id FROM pages p
       JOIN projects pr ON pr.id = p.project_id
       JOIN workspace_members wm ON wm.workspace_id = pr.workspace_id
       WHERE p.id = $1 AND wm.user_id = $2`,
      [req.params.pageId, req.user.id]
    );

    if (!access.rowCount) {
      return res.status(403).json({ message: 'No access to page.' });
    }

    const pos = await pool.query('SELECT COALESCE(MAX(position), -1) + 1 AS next FROM page_blocks WHERE page_id = $1', [
      req.params.pageId
    ]);
    const result = await pool.query(
      'INSERT INTO page_blocks (page_id, type, content, position) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.params.pageId, parsed.data.type, parsed.data.content, pos.rows[0].next]
    );

    await pool.query('UPDATE pages SET updated_at = NOW() WHERE id = $1', [req.params.pageId]);
    return res.status(201).json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to add block.', error: error.message });
  }
});

// Update existing block content.
pageRouter.put('/blocks/:blockId', async (req, res) => {
  const parsed = blockSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload.' });
  }

  try {
    const result = await pool.query(
      `UPDATE page_blocks b
       SET type = $1, content = $2
       FROM pages p
       JOIN projects pr ON pr.id = p.project_id
       JOIN workspace_members wm ON wm.workspace_id = pr.workspace_id
       WHERE b.id = $3 AND p.id = b.page_id AND wm.user_id = $4
       RETURNING b.*`,
      [parsed.data.type, parsed.data.content, req.params.blockId, req.user.id]
    );

    if (!result.rowCount) {
      return res.status(404).json({ message: 'Block not found.' });
    }
    return res.json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update block.', error: error.message });
  }
});

// Reorder blocks via drag and drop list of block IDs.
pageRouter.put('/:pageId/reorder', async (req, res) => {
  const orderSchema = z.object({ blockIds: z.array(z.string().uuid()) });
  const parsed = orderSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (let i = 0; i < parsed.data.blockIds.length; i += 1) {
      await client.query('UPDATE page_blocks SET position = $1 WHERE id = $2 AND page_id = $3', [
        i,
        parsed.data.blockIds[i],
        req.params.pageId
      ]);
    }
    await client.query('UPDATE pages SET updated_at = NOW() WHERE id = $1', [req.params.pageId]);
    await client.query('COMMIT');
    return res.json({ message: 'Reordered successfully.' });
  } catch (error) {
    await client.query('ROLLBACK');
    return res.status(500).json({ message: 'Failed to reorder blocks.', error: error.message });
  } finally {
    client.release();
  }
});
