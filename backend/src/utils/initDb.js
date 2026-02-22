import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool } from '../config/db.js';

// Apply SQL schema to PostgreSQL for local setup.
async function init() {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const schemaPath = path.resolve(__dirname, '../../sql/schema.sql');
  const sql = await fs.readFile(schemaPath, 'utf8');
  await pool.query(sql);
  console.log('Database schema initialized.');
  await pool.end();
}

init().catch((error) => {
  console.error('Schema initialization failed:', error);
  process.exit(1);
});
