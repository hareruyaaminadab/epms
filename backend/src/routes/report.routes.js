import { Router } from 'express';
import { getDb } from '../config/db.js';

const router = Router();

// GET /api/payroll-report?month=YYYY-MM
router.get('/payroll-report', async (req, res) => {
  try {
    const { month } = req.query || {};
    if (!month) return res.status(400).json({ error: 'month is required (YYYY-MM)' });

    const db = getDb();
    const [rows] = await db.query(
      `SELECT
         e.firstName,
         e.lastName,
         e.position,
         d.departementName,
         sp.netSalary,
         sp.month
       FROM salary_payrolls sp
       JOIN employees e ON e.employeeNumber = sp.employeeNumber
       JOIN departments d ON d.departementCode = e.departmentCode
       WHERE sp.month = ?
       ORDER BY e.lastName ASC, e.firstName ASC`,
      [month]
    );

    return res.json({ month, report: rows });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

export default router;

