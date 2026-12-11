import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

export const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    'postgresql://nexus_user:nexus_password@localhost:5432/nexus_ai',
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL client error:', err);
});