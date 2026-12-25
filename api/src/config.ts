import 'dotenv/config';
import path from 'node:path';
import { z } from 'zod';

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  FRONTEND_ORIGINS: z.string().default('http://localhost:4200,http://127.0.0.1:4200'),
  DATABASE_HOST: z.string().min(1),
  DATABASE_PORT: z.coerce.number().int().min(1).max(65535).default(3306),
  DATABASE_NAME: z.string().min(1),
  DATABASE_USER: z.string().min(1),
  DATABASE_PASSWORD: z.string(),
  DATABASE_CONNECTION_LIMIT: z.coerce.number().int().min(1).max(100).default(10),
  JWT_SECRET: z.string().min(32),
  DEMO_AUTH_ENABLED: z.enum(['true', 'false']).default('false'),
  UPLOAD_DIRECTORY: z.string().default('./uploads'),
});

const parsed = environmentSchema.safeParse(process.env);
if (!parsed.success) {
  throw new Error(`Invalid API configuration: ${parsed.error.issues.map((issue) => issue.path.join('.')).join(', ')}`);
}

if (parsed.data.DEMO_AUTH_ENABLED === 'true' && parsed.data.NODE_ENV === 'production') {
  throw new Error('DEMO_AUTH_ENABLED cannot be enabled in production.');
}

export const config = {
  environment: parsed.data.NODE_ENV,
  port: parsed.data.PORT,
  frontendOrigins: parsed.data.FRONTEND_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean),
  database: {
    host: parsed.data.DATABASE_HOST,
    port: parsed.data.DATABASE_PORT,
    name: parsed.data.DATABASE_NAME,
    user: parsed.data.DATABASE_USER,
    password: parsed.data.DATABASE_PASSWORD,
    connectionLimit: parsed.data.DATABASE_CONNECTION_LIMIT,
  },
  jwtSecret: parsed.data.JWT_SECRET,
  demoAuthEnabled: parsed.data.DEMO_AUTH_ENABLED === 'true',
  uploadDirectory: path.resolve(process.cwd(), parsed.data.UPLOAD_DIRECTORY),
};
