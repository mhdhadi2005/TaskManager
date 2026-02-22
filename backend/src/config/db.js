import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;

// Shared PostgreSQL connection pool for all route handlers.
export const pool = new Pool({
  connectionString: env.databaseUrl
});
