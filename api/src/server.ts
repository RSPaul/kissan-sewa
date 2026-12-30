import { app } from './app.js';
import { config } from './config.js';
import { pool } from './database/pool.js';
import { provisionConfiguredAdmin } from './modules/admin/admin-auth.service.js';

if (config.admin) {
  await provisionConfiguredAdmin(config.admin.email, config.admin.password);
}

const server = app.listen(config.port, '127.0.0.1', () => {
  console.log(`Kissan Sewa API listening on http://127.0.0.1:${config.port}`);
});

async function shutdown(signal: string): Promise<void> {
  console.log(`Received ${signal}; shutting down API.`);
  server.close(async (error) => {
    if (error) {
      console.error('HTTP server shutdown failed.', error);
      process.exitCode = 1;
    }
    await pool.end();
    process.exit();
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
