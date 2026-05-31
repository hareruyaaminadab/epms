import { Router } from 'express';
import bcrypt from 'bcrypt';
import { getDb } from '../config/db.js';

const router = Router();

router.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ error: 'username and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'password must be at least 6 characters' });
    }

    const db = getDb();

    const passwordHash = await bcrypt.hash(password, 10);

    // Assumes `users.username` is UNIQUE (or PRIMARY) in your epms.sql schema.
    const [result] = await db.query(
      `INSERT INTO users (username, passwordHash, role)
       VALUES (?, ?, 'user')
       ON DUPLICATE KEY UPDATE
         passwordHash = VALUES(passwordHash),
         role = VALUES(role)`,
      [username, passwordHash]
    );

    return res.status(201).json({ ok: true, username });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ error: 'username and password are required' });
    }

    const db = getDb();
    const [rows] = await db.query('SELECT id, username, passwordHash, role FROM users WHERE username = ? LIMIT 1', [username]);
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });

    const user = rows[0];
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    req.session.user = { id: user.id, username: user.username, role: user.role };
    return res.json({ user: req.session.user });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

router.get('/me', (req, res) => {
  if (!req.session?.user) return res.json({ user: null });
  return res.json({ user: req.session.user });
});

export default router;

