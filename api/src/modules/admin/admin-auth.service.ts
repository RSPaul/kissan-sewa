import { randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import type { RowDataPacket } from 'mysql2';
import { pool, inTransaction } from '../../database/pool.js';
import { HttpError } from '../../errors/http-error.js';

const saltLength = 16;
const keyLength = 64;

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keyLength, (error, key) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(key);
    });
  });
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(saltLength);
  const key = await deriveKey(password, salt);
  return `scrypt$${salt.toString('base64url')}$${key.toString('base64url')}`;
}

async function verifyPassword(password: string, encodedHash: string): Promise<boolean> {
  const [algorithm, saltValue, keyValue] = encodedHash.split('$');
  if (algorithm !== 'scrypt' || !saltValue || !keyValue) return false;

  const salt = Buffer.from(saltValue, 'base64url');
  const expectedKey = Buffer.from(keyValue, 'base64url');
  if (salt.length !== saltLength || expectedKey.length !== keyLength) return false;

  const actualKey = await deriveKey(password, salt);
  return timingSafeEqual(actualKey, expectedKey);
}

export async function provisionConfiguredAdmin(email: string, password: string): Promise<void> {
  const passwordHash = await hashPassword(password);

  await inTransaction(async (connection) => {
    const [existingRows] = await connection.execute<RowDataPacket[]>(
      'SELECT user_id FROM admin_accounts WHERE email = ? FOR UPDATE',
      [email],
    );
    const existingUserId = existingRows[0]?.['user_id'];
    const userId = typeof existingUserId === 'string' ? existingUserId : randomUUID();

    if (typeof existingUserId === 'string') {
      await connection.execute(
        'UPDATE admin_accounts SET password_hash = ? WHERE user_id = ?',
        [passwordHash, userId],
      );
    } else {
      await connection.execute(
        'INSERT INTO users (id, phone_number) VALUES (?, NULL)',
        [userId],
      );
      await connection.execute(
        'INSERT INTO admin_accounts (user_id, email, password_hash) VALUES (?, ?, ?)',
        [userId, email, passwordHash],
      );
    }

    const [otherAdminRows] = await connection.execute<RowDataPacket[]>(
      'SELECT user_id FROM admin_accounts WHERE email <> ?',
      [email],
    );
    const managedPermissions = ['listings.review', 'users.view', 'settings.manage'];
    for (const row of otherAdminRows) {
      for (const permission of managedPermissions) {
        await connection.execute(
          'DELETE FROM user_permissions WHERE user_id = ? AND permission_code = ?',
          [row['user_id'], permission],
        );
      }
    }
    await connection.execute('DELETE FROM admin_accounts WHERE email <> ?', [email]);
    for (const permission of managedPermissions) {
      await connection.execute(
        'INSERT IGNORE INTO user_permissions (user_id, permission_code) VALUES (?, ?)',
        [userId, permission],
      );
    }
  });
}

export async function authenticateAdmin(email: string, password: string): Promise<string> {
  const [rows] = await pool.execute<RowDataPacket[]>(
    `SELECT a.user_id, a.password_hash
     FROM admin_accounts a
     JOIN users u ON u.id = a.user_id
     WHERE a.email = ? AND u.account_status = 'active'
     LIMIT 1`,
    [email],
  );
  const account = rows[0];
  if (!account) {
    await deriveKey(password, Buffer.alloc(saltLength));
    throw new HttpError(401, 'ADMIN_CREDENTIALS_INVALID', 'The email or password is incorrect.');
  }

  const isValid = await verifyPassword(password, String(account['password_hash']));
  if (!isValid) {
    throw new HttpError(401, 'ADMIN_CREDENTIALS_INVALID', 'The email or password is incorrect.');
  }

  return String(account['user_id']);
}
