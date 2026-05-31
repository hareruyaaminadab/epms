# EPMS Fullstack Build Plan (Approval Required)

## Information gathered
- `frontend/` exists (Vite + React 19 + Tailwind, axios + react-router-dom installed).
- `backend/` exists only with dependencies (no source code yet).
- There are currently no API endpoints, DB schema, or UI pages implemented.

## Plan
### Backend (Express + MySQL)
- Create backend skeleton under `backend/` (as `backend-project`):
  - `src/index.js` (Express server)
  - `src/config/db.js` (mysql2 pool)
  - `src/routes/auth.routes.js`
  - `src/routes/employee.routes.js`
  - `src/routes/department.routes.js`
  - `src/routes/salary.routes.js`
  - `src/routes/report.routes.js`
  - `src/middleware/auth.js` (session-based guard)
- Add MySQL database and tables:
  - `departments(departementCode PK, departementName, grossSalary)`
  - `employees(employeeNumber PK, firstName, lastName, position, address, telephone, gender, hiredDate, departmentCode FK)`
  - `salary_payrolls(id PK, month, totalDeduction, netSalary, glossSalary, employeeNumber FK, UNIQUE(employeeNumber, month))`
  - `users(id PK, username UNIQUE, passwordHash, role)`
- Implement endpoints:
  - Employee/Department: **Insert + List**
  - Salary: **Insert + Retrieve + Update + Delete**
  - Reports: `GET /api/payroll-report?month=YYYY-MM`
- Auth:
  - Implement session-based login using `express-session` (add dependency if missing) and bcrypt.

### Frontend (React + Tailwind + Axios)
- Replace `frontend/src/App.jsx` with:
  - Layout + responsive navbar (Employee, Department, Salary, Reports, Logout)
  - React Router pages
- Create UI pages with forms and tables:
  - `LoginPage`
  - `EmployeePage`
  - `DepartmentPage`
  - `SalaryPage` (table supports edit/delete)
  - `ReportsPage` (month input and report table)
- Create axios client:
  - `frontend/src/api/client.js`
  - Use `withCredentials` for session.

## Dependent files
- `backend/package.json` (may add `express-session`, `cookie-parser`, etc.)
- `frontend/src/App.jsx`
- New frontend components under `frontend/src/pages/*` and `frontend/src/api/*`
- New backend files under `backend/src/*`

## Followup steps after code
- Create `backend/epms.sql` and/or scripts to run migration.
- Start MySQL, run backend with nodemon, start frontend with Vite.

<ask_followup_question>
Approve this build plan so I can start creating the backend skeleton, MySQL schema (EPMS database + tables), and then wire the React pages + Axios integration.
</ask_followup_question>

