import { Router } from 'express';
import { getDb } from '../config/db.js';

const router = Router();

// Insert operation
router.post('/', async (req, res) => {
  try {
    const { employeeNumber, month, glossSalary, totalDeduction, netSalary } = req.body || {};
    if (!employeeNumber || !month) {
      return res.status(400).json({ error: 'employeeNumber and month are required' });
    }

    const db = getDb();
    await db.query(
      `INSERT INTO salary_payrolls
      (employeeNumber, month, glossSalary, totalDeduction, netSalary)
      VALUES (?, ?, ?, ?, ?)`,
      [employeeNumber, month, glossSalary ?? null, totalDeduction ?? null, netSalary ?? null]
    );

    return res.status(201).json({ ok: true });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Retrieve
router.get('/', async (_req, res) => {
  try {
    const db = getDb();
    const [rows] = await db.query(
      `SELECT sp.*, e.firstName, e.lastName, d.departementName
       FROM salary_payrolls sp
       JOIN employees e ON e.employeeNumber = sp.employeeNumber
       JOIN departments d ON d.departementCode = e.departmentCode
       ORDER BY sp.month DESC`
    );
    return res.json({ payrolls: rows });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Update
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { glossSalary, totalDeduction, netSalary } = req.body || {};

    const db = getDb();
    await db.query(
      `UPDATE salary_payrolls
       SET glossSalary = ?, totalDeduction = ?, netSalary = ?
       WHERE id = ?`,
      [glossSalary ?? null, totalDeduction ?? null, netSalary ?? null, id]
    );

    return res.json({ ok: true });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Delete
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDb();
    await db.query('DELETE FROM salary_payrolls WHERE id = ?', [id]);
    return res.json({ ok: true });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

export default router;

