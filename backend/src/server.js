import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { authRouter } from './routes/authRoutes.js';
import { requireAuth } from './middleware/auth.js';
import { workspaceRouter } from './routes/workspaceRoutes.js';
import { projectRouter } from './routes/projectRoutes.js';
import { pageRouter } from './routes/pageRoutes.js';
import { taskRouter } from './routes/taskRoutes.js';

const app = express();

// Middlewares for JSON body parsing and CORS support.
app.use(cors({ origin: env.clientUrl }));
app.use(express.json());

// Health check endpoint for simple uptime validation.
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Public auth endpoints.
app.use('/api/auth', authRouter);

// Protected resource endpoints.
app.use('/api/workspaces', requireAuth, workspaceRouter);
app.use('/api/projects', requireAuth, projectRouter);
app.use('/api/pages', requireAuth, pageRouter);
app.use('/api/tasks', requireAuth, taskRouter);

app.listen(env.port, () => {
  // Startup log for local development visibility.
  console.log(`Backend running on http://localhost:${env.port}`);
});
