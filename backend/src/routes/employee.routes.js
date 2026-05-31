import { Router } from 'express';
import { getDb } from '../config/db.js';

const router = Router();

// Insert operation
router.post('/', async (req, res) => {
  try {
    const {
      employeeNumber,
      firstName,
      lastName,
      position,
      address,
      telephone,
      gender,
      hiredDate,
      departmentCode,
    } = req.body || {};

    if (!employeeNumber || !firstName || !lastName || !departmentCode) {
      return res.status(400).json({ error: 'employeeNumber, firstName, lastName, departmentCode are required' });
    }

    const db = getDb();
    await db.query(
      `INSERT INTO employees
      (employeeNumber, firstName, lastName, position, address, telephone, gender, hiredDate, departmentCode)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        employeeNumber,
        firstName,
        lastName,
        position || null,
        address || null,
        telephone || null,
        gender || null,
        hiredDate ? hiredDate : null,
        departmentCode,
      ]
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
    const [rows] = await db.query(
      `SELECT e.*, d.departementName
       FROM employees e
       JOIN departments d ON d.departementCode = e.departmentCode
       ORDER BY e.employeeNumber DESC`
    );
    return res.json({ employees: rows });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

export default router;

