import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  FRONTEND_ORIGINS: z.string().optional(),
  DATABASE_HOST: z.string().min(1),
  DATABASE_PORT: z.coerce.number().int().min(1).max(65535).default(3306),
  DATABASE_NAME: z.string().min(1),
  DATABASE_USER: z.string().min(1),
  DATABASE_PASSWORD: z.string(),
  DATABASE_SSL: z.enum(['true', 'false']).default('false'),
  DATABASE_SSL_CA: z.string().optional(),
  DATABASE_ALLOW_PUBLIC_KEY_RETRIEVAL: z.enum(['true', 'false']).default('false'),
  DATABASE_CONNECTION_LIMIT: z.coerce.number().int().min(1).max(100).default(10),
  JWT_SECRET: z.string().min(32),
  ADMIN_EMAIL: z.string().email().max(254).transform((value) => value.toLowerCase()).optional(),
  ADMIN_PASSWORD: z.string().min(12).max(128).optional(),
  DEMO_AUTH_ENABLED: z.enum(['true', 'false']).default('false'),
  UPLOAD_DIRECTORY: z.string().default('./uploads'),
}).superRefine((environment, context) => {
  if (Boolean(environment.ADMIN_EMAIL) !== Boolean(environment.ADMIN_PASSWORD)) {
    context.addIssue({
      code: 'custom',
      path: ['ADMIN_EMAIL'],
      message: 'ADMIN_EMAIL and ADMIN_PASSWORD must be configured together.',
    });
  }
});

const parsed = environmentSchema.safeParse(process.env);
if (!parsed.success) {
  throw new Error(`Invalid API configuration: ${parsed.error.issues.map((issue) => issue.path.join('.')).join(', ')}`);
}

if (
  parsed.data.DATABASE_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true' &&
  (parsed.data.NODE_ENV === 'production' ||
    !['localhost', '127.0.0.1', '::1'].includes(parsed.data.DATABASE_HOST.toLowerCase()))
) {
  throw new Error('DATABASE_ALLOW_PUBLIC_KEY_RETRIEVAL is only allowed for non-production localhost databases.');
}

export const config = {
  environment: parsed.data.NODE_ENV,
  port: parsed.data.PORT,
  frontendOrigins: (
    parsed.data.FRONTEND_ORIGINS ??
    (parsed.data.NODE_ENV === 'production'
      ? ''
      : 'http://localhost:4200,http://127.0.0.1:4200')
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  frontendDirectory: path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '../../dist/kissan-sewa/browser',
  ),
  database: {
    host: parsed.data.DATABASE_HOST,
    port: parsed.data.DATABASE_PORT,
    name: parsed.data.DATABASE_NAME,
    user: parsed.data.DATABASE_USER,
    password: parsed.data.DATABASE_PASSWORD,
    ssl: parsed.data.DATABASE_SSL === 'true',
    sslCa: parsed.data.DATABASE_SSL_CA || null,
    allowPublicKeyRetrieval: parsed.data.DATABASE_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true',
    connectionLimit: parsed.data.DATABASE_CONNECTION_LIMIT,
  },
  jwtSecret: parsed.data.JWT_SECRET,
  admin:
    parsed.data.ADMIN_EMAIL && parsed.data.ADMIN_PASSWORD
      ? { email: parsed.data.ADMIN_EMAIL, password: parsed.data.ADMIN_PASSWORD }
      : null,
  demoAuthEnabled: parsed.data.DEMO_AUTH_ENABLED === 'true',
  uploadDirectory: path.resolve(process.cwd(), parsed.data.UPLOAD_DIRECTORY),
};
