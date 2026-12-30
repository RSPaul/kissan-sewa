import 'dotenv/config';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import mysql from 'mysql2/promise';
import { config } from './config.js';

const migrationsDirectory = path.resolve(process.cwd(), 'migrations');
const connection = await mysql.createConnection({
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
  multipleStatements: true,
  charset: 'utf8mb4',
});

try {
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version VARCHAR(255) NOT NULL PRIMARY KEY,
      applied_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  `);
  const versions = await connection.query<mysql.RowDataPacket[]>(
    'SELECT version FROM schema_migrations',
  );
  const applied = new Set(versions[0].map((row) => row['version'] as string));
  const files = (await readdir(migrationsDirectory))
    .filter((file) => /^\d+_[\w-]+\.sql$/.test(file))
    .sort();

  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = await readFile(path.join(migrationsDirectory, file), 'utf8');
    await connection.query(sql);
    await connection.execute('INSERT INTO schema_migrations (version) VALUES (?)', [file]);
    console.log(`Applied migration ${file}`);
  }
} finally {
  await connection.end();
}
