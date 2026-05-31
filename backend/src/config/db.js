import mysql from 'mysql2/promise';

global.__epms_mysql_pool__ = global.__epms_mysql_pool__ || null;

export function getDb() {
  if (global.__epms_mysql_pool__) return global.__epms_mysql_pool__;

  const {
    DB_HOST = 'localhost',
    DB_USER = 'root',
    DB_PASSWORD = '',
    DB_NAME = 'epms',
    DB_PORT = '3306',
  } = process.env;

  global.__epms_mysql_pool__ = mysql.createPool({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    port: Number(DB_PORT),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  return global.__epms_mysql_pool__;
}

