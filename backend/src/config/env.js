import dotenv from 'dotenv';

dotenv.config();

// Centralized environment variables used by backend modules.
export const env = {
  port: Number(process.env.PORT || 4000),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET || 'dev-secret',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173'
};

if (!env.databaseUrl) {
  throw new Error('DATABASE_URL is required in environment variables.');
}
