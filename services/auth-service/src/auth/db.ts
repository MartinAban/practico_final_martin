import * as dotenv from 'dotenv';
dotenv.config();

import { Pool } from 'pg';
import * as bcrypt from 'bcryptjs';


console.log('PGPORT:', process.env.PGPORT);
console.log('PGUSER:', process.env.PGUSER);
console.log('PGPASSWORD:', process.env.PGPASSWORD);
console.log('PGDATABASE:', process.env.PGDATABASE);

export const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT) || 5433,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
  ssl: false,
});

// Crear tabla
export async function initDb() {
  const client = await pool.connect();

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // Crear usuario admin
    const result = await client.query(
      'SELECT * FROM users WHERE email=$1',
      ['admin@farmacia.com']
    );

    if (result.rows.length === 0) {
      const hashedPassword = await bcrypt.hash('123456', 10);

      await client.query(
        'INSERT INTO users (email, password_hash) VALUES ($1, $2)',
        ['admin@farmacia.com', hashedPassword]
      );

      console.log('Admin user created');
    }
  } finally {
    client.release();
  }
}