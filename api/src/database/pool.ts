import mysql, { type Pool, type PoolConnection } from 'mysql2/promise';
import { config } from '../config.js';

export const pool: Pool = mysql.createPool({
  host: config.database.host,
  port: config.database.port,
  user: config.database.user,
  password: config.database.password,
  allowPublicKeyRetrieval: config.database.allowPublicKeyRetrieval,
  database: config.database.name,
  ssl: config.database.ssl
    ? {
        rejectUnauthorized: true,
        ...(config.database.sslCa ? { ca: config.database.sslCa } : {}),
      }
    : undefined,
  connectionLimit: config.database.connectionLimit,
  charset: 'utf8mb4',
  timezone: 'Z',
  decimalNumbers: true,
  enableKeepAlive: true,
  waitForConnections: true,
  queueLimit: 0,
});

export async function inTransaction<T>(operation: (connection: PoolConnection) => Promise<T>): Promise<T> {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await operation(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
