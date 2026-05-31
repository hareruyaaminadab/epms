-- EPMS (SmartPark) - MySQL Schema
-- Create database: EPMS

CREATE DATABASE IF NOT EXISTS EPMS CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE EPMS;

-- Departments
CREATE TABLE IF NOT EXISTS departments (
  departementCode VARCHAR(20) NOT NULL,
  departementName VARCHAR(100) NOT NULL,
  grossSalary DECIMAL(15,2) NULL,
  PRIMARY KEY (departementCode)
) ENGINE=InnoDB;

-- Employees
CREATE TABLE IF NOT EXISTS employees (
  employeeNumber INT NOT NULL,
  firstName VARCHAR(50) NOT NULL,
  lastName VARCHAR(50) NOT NULL,
  position VARCHAR(100) NULL,
  address VARCHAR(200) NULL,
  telephone VARCHAR(30) NULL,
  gender VARCHAR(10) NULL,
  hiredDate DATE NULL,
  departmentCode VARCHAR(20) NOT NULL,

  PRIMARY KEY (employeeNumber),
  CONSTRAINT fk_employees_department
    FOREIGN KEY (departmentCode) REFERENCES departments(departementCode)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Salary / Payroll records (by month)
CREATE TABLE IF NOT EXISTS salary_payrolls (
  id INT NOT NULL AUTO_INCREMENT,
  employeeNumber INT NOT NULL,
  month VARCHAR(7) NOT NULL, -- YYYY-MM
  glossSalary DECIMAL(15,2) NULL,
  totalDeduction DECIMAL(15,2) NULL,
  netSalary DECIMAL(15,2) NULL,

  PRIMARY KEY (id),
  UNIQUE KEY uq_employee_month (employeeNumber, month),

  CONSTRAINT fk_salary_employee
    FOREIGN KEY (employeeNumber) REFERENCES employees(employeeNumber)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- Users (for login)
CREATE TABLE IF NOT EXISTS users (
  id INT NOT NULL AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL,
  passwordHash VARCHAR(200) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'admin',
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username)
) ENGINE=InnoDB;

-- Insert sample departments (optional)
INSERT INTO departments (departementCode, departementName, grossSalary) VALUES
('CW','Carwash',300000),
('ST','Stock',200000),
('MC','Mechanic',450000),
('ADMS','Administration',600000)
ON DUPLICATE KEY UPDATE
  departementName=VALUES(departementName),
  grossSalary=VALUES(grossSalary);

