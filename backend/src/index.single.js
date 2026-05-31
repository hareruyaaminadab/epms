import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import session from 'express-session';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcrypt';
import mysql from 'mysql2/promise';

dotenv.config();

const app = express();

const globalAny = global;

function getDb() {
  if (globalAny.__epms_mysql_pool__) return globalAny.__epms_mysql_pool__;

  const {
    DB_HOST = 'localhost',
    DB_USER = 'root',
    DB_PASSWORD = '',
    DB_NAME = 'epms',
    DB_PORT = '3306',
  } = process.env;

  globalAny.__epms_mysql_pool__ = mysql.createPool({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    port: Number(DB_PORT),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  return globalAny.__epms_mysql_pool__;
}

async function seedAdmin({ username, password }) {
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

function requireAuth(req, res, next) {
  if (req.session && req.session.user) return next();
  return res.status(401).json({ error: 'Unauthorized' });
}

function requireAdmin(req, res, next) {
  if (req.session?.user?.role === 'admin') return next();
  return res.status(403).json({ error: 'Forbidden' });
}

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'change-me',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 8, // 8 hours
    },
  })
);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// Bootstrap admin user
async function bootstrap() {
  const username = process.env.BOOTSTRAP_USERNAME;
  const password = process.env.BOOTSTRAP_PASSWORD;
  if (!username || !password) return;
  await seedAdmin({ username, password });
}

// Auth routes: /api/auth
app.post('/api/auth/register', async (req, res) => {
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

    await db.query(
      `INSERT INTO users (username, passwordHash, role)
       VALUES (?, ?, 'user')
       ON DUPLICATE KEY UPDATE
         passwordHash = VALUES(passwordHash),
         role = VALUES(role)`,
      [username, passwordHash]
    );

    return res.status(201).json({ ok: true, username });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ error: 'username and password are required' });
    }

    const db = getDb();
    const [rows] = await db.query(
      'SELECT id, username, passwordHash, role FROM users WHERE username = ? LIMIT 1',
      [username]
    );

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

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

app.get('/api/auth/me', (req, res) => {
  if (!req.session?.user) return res.json({ user: null });
  return res.json({ user: req.session.user });
});

// Employees
app.post('/api/employees', requireAuth, async (req, res) => {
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
      return res
        .status(400)
        .json({ error: 'employeeNumber, firstName, lastName, departmentCode are required' });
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

app.get('/api/employees', requireAuth, async (_req, res) => {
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

// Departments
app.post('/api/departments', requireAuth, async (req, res) => {
  try {
    const { departementCode, departementName, grossSalary } = req.body || {};
    if (!departementCode || !departementName) {
      return res
        .status(400)
        .json({ error: 'departementCode and departementName are required' });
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

app.get('/api/departments', requireAuth, async (_req, res) => {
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

// Salary payrolls
app.post('/api/salary', requireAuth, async (req, res) => {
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

app.get('/api/salary', requireAuth, async (_req, res) => {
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

app.put('/api/salary/:id', requireAuth, async (req, res) => {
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

app.delete('/api/salary/:id', requireAuth, async (req, res) => {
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

// Reports
app.get('/api/payroll-report', requireAuth, async (req, res) => {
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

const port = process.env.PORT || 4000;

bootstrap()
  .catch(() => {
    // eslint-disable-next-line no-console
    console.log('Bootstrap skipped/failed');
  })
  .finally(() => {
    app.listen(port, () => {
      // eslint-disable-next-line no-console
      console.log(`EPMS backend running on http://localhost:${port}`);
    });
  });
