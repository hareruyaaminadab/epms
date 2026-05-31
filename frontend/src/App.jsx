import { useEffect, useState } from 'react';
import { BrowserRouter, Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom';

import { api } from './api/client';
import { register } from './api/auth';

function RegisterPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    if (!username || !password) {
      setError('username and password are required');
      return;
    }
    if (password !== confirm) {
      setError('passwords do not match');
      return;
    }

    try {
      await register(username, password);
      navigate('/login');
    } catch (err) {
      setError(err?.response?.data?.error || 'Registration failed');
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow p-6">
        <h1 className="text-2xl font-bold mb-2">Create account</h1>
        <p className="text-gray-600 mb-4">Register before you sign in</p>

        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium">Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Confirm Password</label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="mt-1 w-full border rounded px-3 py-2"
              required
            />
          </div>

          {error ? <div className="text-red-600 text-sm">{error}</div> : null}

          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded font-semibold">Register</button>
        </form>

        <div className="text-sm mt-4 text-center">
          Already have an account? <Link to="/login" className="text-blue-600 hover:underline">Sign in</Link>
        </div>

        <div className="text-xs text-gray-500 mt-4">After registering, sign in using your account.</div>
      </div>
    </div>
  );
}

function LoginPage({ setUser }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/login', { username, password });
      setUser(res.data.user || { username });
      navigate('/dashboard');
    } catch (err) {
      setError(err?.response?.data?.error || 'Login failed');
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow p-6">
        <h1 className="text-2xl font-bold mb-2">SmartPark EPMS</h1>
        <p className="text-gray-600 mb-4">Sign in to manage payroll</p>

        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium">Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full border rounded px-3 py-2"
              required
            />
          </div>
          {error ? <div className="text-red-600 text-sm">{error}</div> : null}
          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded font-semibold">Login</button>
        </form>

        <div className="text-sm mt-4 text-center">
          Don't have an account? <Link to="/register" className="text-blue-600 hover:underline">Register here</Link>
        </div>

        <div className="text-xs text-gray-500 mt-4">Admin is bootstrapped from MySQL `users` table.</div>
      </div>
    </div>
  );
}

function Navbar({ user, setUser }) {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { to: '/employees', label: 'Employee', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
    { to: '/departments', label: 'Department', icon: 'M19 21V5a2 2 0 00-2-2H5a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
    { to: '/salary', label: 'Salary', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
    { to: '/reports', label: 'Reports', icon: 'M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
  ];

  const logout = async () => {
    try {
      await api.post('/auth/logout');
      setUser(null);
      navigate('/login');
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  return (
    <div className="border-b bg-white sticky top-0 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/dashboard" className="font-black text-2xl text-blue-600 tracking-tighter">EPMS</Link>
          <nav className="hidden md:flex gap-2 items-center">
            {navItems.map(item => (
              <NavLink 
                key={item.to} 
                to={item.to} 
                className={({ isActive }) => 
                  `flex items-center gap-2 px-3 py-2 rounded-lg font-bold transition-all duration-200 ${
                    isActive ? 'bg-blue-600 text-white shadow-md' : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600'
                  }`
                }
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon} />
                </svg>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:block text-right">
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider leading-none">Admin User</p>
            <p className="text-sm font-black text-gray-800">{user?.username}</p>
          </div>
          <button onClick={logout} className="bg-red-50 text-red-600 hover:bg-red-600 hover:text-white px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 border border-red-100 shadow-sm">
            Logout
          </button>
          <button onClick={() => setIsOpen(!isOpen)} className="md:hidden p-2 text-gray-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" /></svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`${isOpen ? 'block' : 'hidden'} md:hidden bg-gray-50 border-t p-4 space-y-2`}>
        {navItems.map(item => (
          <NavLink 
            key={item.to} 
            to={item.to} 
            onClick={() => setIsOpen(false)}
            className={({ isActive }) => `block px-4 py-3 rounded-xl font-bold ${isActive ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-blue-100'}`}
          >
            {item.label}
          </NavLink>
        ))}
      </div>
    </div>
  );
}

function RequireAuth({ user, children }) {
  const navigate = useNavigate();
  useEffect(() => {
    if (!user) navigate('/login');
  }, [user, navigate]);

  if (!user) return null;
  return children;
}

function EmployeePage() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({
    employeeNumber: '',
    firstName: '',
    lastName: '',
    position: '',
    address: '',
    telephone: '',
    gender: '',
    hiredDate: '',
    departmentCode: '',
  });
  const [departments, setDepartments] = useState([]);

  async function load() {
    const emp = await api.get('/employees');
    setEmployees(emp.data.employees || []);
    const deps = await api.get('/departments');
    setDepartments(deps.data.departments || []);
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(e) {
    e.preventDefault();
    await api.post('/employees', {
      ...form,
      employeeNumber: Number(form.employeeNumber),
      hiredDate: form.hiredDate || null,
      telephone: form.telephone || null,
      gender: form.gender || null,
      position: form.position || null,
      address: form.address || null,
    });
    await load();
    setForm({
      employeeNumber: '',
      firstName: '',
      lastName: '',
      position: '',
      address: '',
      telephone: '',
      gender: '',
      hiredDate: '',
      departmentCode: '',
    });
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <h2 className="text-xl font-bold mb-4">Employee</h2>

      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-white p-4 rounded shadow mb-6">
        <div>
          <label className="text-sm font-medium">Employee Number</label>
          <input
            className="border rounded w-full px-3 py-2"
            value={form.employeeNumber}
            onChange={(e) => setForm({ ...form, employeeNumber: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="text-sm font-medium">First Name</label>
          <input
            className="border rounded w-full px-3 py-2"
            value={form.firstName}
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="text-sm font-medium">Last Name</label>
          <input
            className="border rounded w-full px-3 py-2"
            value={form.lastName}
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="text-sm font-medium">Department</label>
          <select
            className="border rounded w-full px-3 py-2"
            value={form.departmentCode}
            onChange={(e) => setForm({ ...form, departmentCode: e.target.value })}
            required
          >
            <option value="">Select department</option>
            {departments.map((d) => (
              <option value={d.departementCode} key={d.departementCode}>
                {d.departementName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm font-medium">Position</label>
          <input
            className="border rounded w-full px-3 py-2"
            value={form.position}
            onChange={(e) => setForm({ ...form, position: e.target.value })}
          />
        </div>
        <div>
          <label className="text-sm font-medium">Telephone</label>
          <input
            className="border rounded w-full px-3 py-2"
            value={form.telephone}
            onChange={(e) => setForm({ ...form, telephone: e.target.value })}
          />
        </div>
        <div>
          <label className="text-sm font-medium">Gender</label>
          <select
            className="border rounded w-full px-3 py-2"
            value={form.gender}
            onChange={(e) => setForm({ ...form, gender: e.target.value })}
          >
            <option value="">Select gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">Hired Date</label>
          <input
            type="date"
            className="border rounded w-full px-3 py-2"
            value={form.hiredDate}
            onChange={(e) => setForm({ ...form, hiredDate: e.target.value })}
          />
        </div>
        <div className="md:col-span-2">
          <label className="text-sm font-medium">Address</label>
          <input
            className="border rounded w-full px-3 py-2"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>

        <div className="md:col-span-2">
          <button className="bg-blue-600 text-white px-4 py-2 rounded font-semibold">Save Employee</button>
        </div>
      </form>

      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-3">#</th>
              <th className="p-3">Name</th>
              <th className="p-3">Position</th>
              <th className="p-3">Department</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr key={e.employeeNumber} className="border-t">
                <td className="p-3">{e.employeeNumber}</td>
                <td className="p-3">
                  {e.firstName} {e.lastName}
                </td>
                <td className="p-3">{e.position || '-'}</td>
                <td className="p-3">{e.departementName}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DepartmentPage() {
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({ departementCode: '', departementName: '', grossSalary: '' });

  async function load() {
    const deps = await api.get('/departments');
    setDepartments(deps.data.departments || []);
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(e) {
    e.preventDefault();
    await api.post('/departments', { ...form, grossSalary: form.grossSalary || null });
    setForm({ departementCode: '', departementName: '', grossSalary: '' });
    await load();
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <h2 className="text-xl font-bold mb-4">Department</h2>

      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-white p-4 rounded shadow mb-6">
        <input
          className="border rounded px-3 py-2"
          placeholder="Departement Code"
          value={form.departementCode}
          onChange={(e) => setForm({ ...form, departementCode: e.target.value })}
          required
        />
        <input
          className="border rounded px-3 py-2"
          placeholder="Departement Name"
          value={form.departementName}
          onChange={(e) => setForm({ ...form, departementName: e.target.value })}
          required
        />
        <input
          className="border rounded px-3 py-2"
          placeholder="Gross Salary"
          value={form.grossSalary}
          onChange={(e) => setForm({ ...form, grossSalary: e.target.value })}
        />
        <div className="md:col-span-3">
          <button className="bg-blue-600 text-white px-4 py-2 rounded font-semibold">Save Department</button>
        </div>
      </form>

      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-3">Code</th>
              <th className="p-3">Name</th>
              <th className="p-3">Gross Salary</th>
            </tr>
          </thead>
          <tbody>
            {departments.map((d) => (
              <tr key={d.departementCode} className="border-t">
                <td className="p-3">{d.departementCode}</td>
                <td className="p-3">{d.departementName}</td>
                <td className="p-3">{d.grossSalary ?? '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SalaryPage() {
  const [payrolls, setPayrolls] = useState([]);
  const [form, setForm] = useState({ employeeNumber: '', month: '', glossSalary: '', totalDeduction: '', netSalary: '' });
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);

  async function load() {
    const res = await api.get('/salary');
    setPayrolls(res.data.payrolls || []);
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingId) {
        await api.put(`/salary/${editingId}`, {
          glossSalary: form.glossSalary || null,
          totalDeduction: form.totalDeduction || null,
          netSalary: form.netSalary || null,
        });
      } else {
        await api.post('/salary', {
          employeeNumber: Number(form.employeeNumber),
          month: form.month,
          glossSalary: form.glossSalary || null,
          totalDeduction: form.totalDeduction || null,
          netSalary: form.netSalary || null,
        });
      }
      setEditingId(null);
      setForm({ employeeNumber: '', month: '', glossSalary: '', totalDeduction: '', netSalary: '' });
      await load();
    } finally {
      setLoading(false);
    }
  }

  async function deleteSalary(id) {
    if (!window.confirm('Delete this record?')) return;
    await api.delete(`/salary/${id}`);
    await load();
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <h2 className="text-xl font-bold mb-4">Salary Management</h2>

      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-white p-4 rounded shadow mb-6">
        <input
          className="border rounded px-3 py-2"
          placeholder="Employee #"
          value={form.employeeNumber}
          onChange={(e) => setForm({ ...form, employeeNumber: e.target.value })}
          disabled={editingId}
          required
        />
        <input
          className="border rounded px-3 py-2"
          placeholder="Month (e.g. 2024-01)"
          value={form.month}
          onChange={(e) => setForm({ ...form, month: e.target.value })}
          required
        />
        <input
          className="border rounded px-3 py-2"
          placeholder="Gross Salary"
          value={form.glossSalary}
          onChange={(e) => setForm({ ...form, glossSalary: e.target.value })}
        />
        <div className="md:col-span-3 flex gap-2">
          <button disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded font-semibold">
            {editingId ? 'Update Salary' : 'Save Salary'}
          </button>
          {editingId && (
            <button onClick={() => { setEditingId(null); setForm({ employeeNumber: '', month: '', glossSalary: '' }); }} className="bg-gray-200 px-4 py-2 rounded">Cancel</button>
          )}
        </div>
      </form>

      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="min-w-full text-sm text-left">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">Employee</th>
              <th className="p-3">Month</th>
              <th className="p-3">Gross</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {payrolls.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-3">{p.employeeNumber}</td>
                <td className="p-3">{p.month}</td>
                <td className="p-3">{p.glossSalary}</td>
                <td className="p-3 flex gap-2">
                  <button onClick={() => { setEditingId(p.id); setForm(p); }} className="text-blue-600">Edit</button>
                  <button onClick={() => deleteSalary(p.id)} className="text-red-600">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Dashboard() {
  const [stats, setStats] = useState({ employees: 0, departments: 0, payrolls: 0 });

  useEffect(() => {
    async function fetchStats() {
      try {
        const [empRes, depRes, salRes] = await Promise.all([
          api.get('/employees'),
          api.get('/departments'),
          api.get('/salary')
        ]);
        setStats({
          employees: empRes.data.employees?.length || 0,
          departments: depRes.data.departments?.length || 0,
          payrolls: salRes.data.payrolls?.length || 0,
        });
      } catch (err) {
        console.error("Failed to fetch dashboard stats", err);
      }
    }
    fetchStats();
  }, []);

  const Card = ({ title, value, colorClass, icon }) => (
    <div className={`p-6 rounded-2xl shadow-sm border ${colorClass} bg-white flex items-center justify-between transition-transform hover:scale-105`}>
      <div>
        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">{title}</p>
        <p className="text-4xl font-black text-gray-800">{value}</p>
      </div>
      <div className="opacity-20">
        {icon}
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="mb-10">
        <h1 className="text-4xl font-black text-gray-900 tracking-tight">System Dashboard</h1>
        <p className="text-gray-500 mt-2 text-lg">Real-time overview of your payroll management system.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card 
          title="Total Employees" 
          value={stats.employees} 
          colorClass="border-blue-100 bg-gradient-to-br from-white to-blue-50"
          icon={<svg className="w-16 h-16 text-blue-600" fill="currentColor" viewBox="0 0 20 20"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" /></svg>}
        />
        <Card 
          title="Departments" 
          value={stats.departments} 
          colorClass="border-emerald-100 bg-gradient-to-br from-white to-emerald-50"
          icon={<svg className="w-16 h-16 text-emerald-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-2a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 01-1 1H4a1 1 0 110-2V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z" clipRule="evenodd" /></svg>}
        />
        <Card 
          title="Payroll Processed" 
          value={stats.payrolls} 
          colorClass="border-violet-100 bg-gradient-to-br from-white to-violet-50"
          icon={<svg className="w-16 h-16 text-violet-600" fill="currentColor" viewBox="0 0 20 20"><path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" /><path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" /></svg>}
        />
      </div>

      <div className="mt-12 bg-gray-900 rounded-3xl p-10 text-white flex flex-col md:flex-row items-center justify-between shadow-2xl">
        <div>
          <h2 className="text-2xl font-bold mb-2">Ready to manage your staff?</h2>
          <p className="text-gray-400">Quickly jump to any section to start managing data.</p>
        </div>
        <div className="flex flex-wrap gap-4 mt-6 md:mt-0">
          <Link to="/employees" className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold transition">Manage Employees</Link>
          <Link to="/salary" className="px-6 py-3 bg-white text-gray-900 hover:bg-gray-100 rounded-xl font-bold transition">Process Salary</Link>
        </div>
      </div>
    </div>
  );
}

function ReportPage() {
  const [month, setMonth] = useState('');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function generateReport(e) {
    e.preventDefault();
    if (!month) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/payroll-report?month=${month}`);
      setData(res.data.report || []);
    } catch (err) {
      setError(err?.response?.data?.error || 'Failed to load report data');
    } finally {
      setLoading(false);
    }
  }

  const totalNet = data.reduce((acc, curr) => acc + (Number(curr.netSalary) || 0), 0);

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Payroll Reports</h1>
          <p className="text-gray-500 mt-1">Generate monthly financial summaries</p>
        </div>

        <form onSubmit={generateReport} className="flex gap-2">
          <input
            type="month"
            className="border-2 border-gray-200 rounded-xl px-4 py-2 focus:border-blue-500 outline-none transition"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-100 disabled:bg-blue-300"
          >
            {loading ? 'Generating...' : 'Generate Report'}
          </button>
        </form>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 mb-6 font-medium">{error}</div>}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="p-4 text-left font-bold text-gray-600 uppercase tracking-wider">Employee Name</th>
              <th className="p-4 text-left font-bold text-gray-600 uppercase tracking-wider">Position</th>
              <th className="p-4 text-left font-bold text-gray-600 uppercase tracking-wider">Department</th>
              <th className="p-4 text-right font-bold text-gray-600 uppercase tracking-wider">Net Salary</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {data.length > 0 ? (
              data.map((item, idx) => (
                <tr key={idx} className="hover:bg-blue-50/30 transition">
                  <td className="p-4 font-semibold text-gray-800">{item.firstName} {item.lastName}</td>
                  <td className="p-4 text-gray-600">{item.position || 'N/A'}</td>
                  <td className="p-4 text-gray-600">{item.departementName}</td>
                  <td className="p-4 text-right font-black text-gray-900">${Number(item.netSalary).toLocaleString()}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="p-12 text-center text-gray-400 italic">
                  {loading ? 'Fetching records...' : 'No payroll records found for the selected month.'}
                </td>
              </tr>
            )}
          </tbody>
          {data.length > 0 && (
            <tfoot className="bg-gray-900 text-white font-bold">
              <tr>
                <td colSpan="3" className="p-5 text-right uppercase tracking-widest text-gray-400 text-xs">Total Monthly Expenditure:</td>
                <td className="p-5 text-right text-xl">
                  ${totalNet.toLocaleString()}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {data.length > 0 && (
        <div className="mt-6 flex justify-end">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 text-blue-600 font-bold hover:text-blue-800 transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Export to PDF / Print
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);

  return (
    <BrowserRouter>
      {user && <Navbar user={user} setUser={setUser} />}
      <Routes>
        <Route path="/login" element={<LoginPage setUser={setUser} />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/*"
          element={
            <RequireAuth user={user}>
              <Routes>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/employees" element={<EmployeePage />} />
                <Route path="/departments" element={<DepartmentPage />} />
                <Route path="/salary" element={<SalaryPage />} />
                <Route path="/reports" element={<ReportPage />} />
                <Route path="/" element={<Dashboard />} />
              </Routes>
            </RequireAuth>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
