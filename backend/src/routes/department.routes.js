import { Router } from 'express';
import { getDb } from '../config/db.js';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const { departementCode, departementName, grossSalary } = req.body || {};
    if (!departementCode || !departementName) {
      return res.status(400).json({ error: 'departementCode and departementName are required' });
    }

    const db = getDb();
    await db.query(
      `INSERT INTO departments (departementCode, departementName, grossSalary)
       VALUES (?, ?, ?)`,
      [departementCode, departementName, grossSalary ?? null]
    );

    return res.status(201).json({ ok: true });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

router.get('/', async (_req, res) => {
  try {
    const db = getDb();
    const [rows] = await db.query('SELECT * FROM departments ORDER BY departementCode ASC');
    return res.json({ departments: rows });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

export default router;

