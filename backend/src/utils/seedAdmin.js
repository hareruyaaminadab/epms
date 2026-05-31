import bcrypt from 'bcrypt';
import { getDb } from '../config/db.js';

export async function seedAdmin({ username, password }) {
  const db = getDb();
  const passwordHash = await bcrypt.hash(password, 10);

  await db.query(
    `INSERT INTO users (username, passwordHash, role)
     VALUES (?, ?, 'admin')
     ON DUPLICATE KEY UPDATE
       passwordHash = VALUES(passwordHash),
       role = VALUES(role)`,
    [username, passwordHash]
  );
}

