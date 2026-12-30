import { randomUUID } from 'node:crypto';
import type { RowDataPacket } from 'mysql2';
import { pool, inTransaction } from '../../database/pool.js';
import { HttpError } from '../../errors/http-error.js';

export interface AuthenticatedUser {
  id: string;
  phoneNumber: string | null;
  accountStatus: 'active' | 'suspended' | 'closed';
  fullName: string | null;
  village: string | null;
  preferredLanguage: 'pa' | 'hi' | 'en';
}

interface UserRow extends RowDataPacket {
  id: string;
  phone_number: string | null;
  account_status: AuthenticatedUser['accountStatus'];
  full_name: string | null;
  village_name: string | null;
  preferred_language: AuthenticatedUser['preferredLanguage'] | null;
}

function mapUser(row: UserRow): AuthenticatedUser {
  return {
    id: row.id,
    phoneNumber: row.phone_number,
    accountStatus: row.account_status,
    fullName: row.full_name,
    village: row.village_name,
    preferredLanguage: row.preferred_language ?? 'pa',
  };
}

export async function getUser(userId: string): Promise<AuthenticatedUser> {
  const [rows] = await pool.execute<UserRow[]>(
    `SELECT u.id, u.phone_number, u.account_status, p.full_name, p.village_name, p.preferred_language
     FROM users u LEFT JOIN user_profiles p ON p.user_id = u.id WHERE u.id = ? LIMIT 1`,
    [userId],
  );
  if (!rows[0]) {
    throw new HttpError(404, 'USER_NOT_FOUND', 'The user profile could not be found.');
  }
  return mapUser(rows[0]);
}

export async function getOrCreateDemoUser(phoneNumberInput: string): Promise<AuthenticatedUser> {
  const phoneNumber = phoneNumberInput.replace(/\D/g, '');
  if (!/^\d{10}$/.test(phoneNumber)) {
    throw new HttpError(400, 'INVALID_PHONE_NUMBER', 'Enter a valid 10-digit mobile number.');
  }

  const userId = await inTransaction(async (connection) => {
    await connection.execute(
      'INSERT IGNORE INTO users (id, phone_number) VALUES (?, ?)',
      [randomUUID(), phoneNumber],
    );
    const [users] = await connection.execute<RowDataPacket[]>(
      'SELECT id, account_status FROM users WHERE phone_number = ? FOR UPDATE',
      [phoneNumber],
    );
    const row = users[0];
    if (!row || row['account_status'] !== 'active') {
      throw new HttpError(403, 'ACCOUNT_UNAVAILABLE', 'This account is unavailable.');
    }
    await connection.execute(
      'INSERT IGNORE INTO user_profiles (user_id) VALUES (?)',
      [row['id']],
    );
    return row['id'] as string;
  });
  return getUser(userId);
}

export async function updateUserProfile(
  userId: string,
  profile: { fullName: string; village: string; preferredLanguage: 'pa' | 'hi' | 'en' },
): Promise<AuthenticatedUser> {
  await pool.execute(
    `INSERT INTO user_profiles (user_id, full_name, village_name, preferred_language)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       full_name = VALUES(full_name),
       village_name = VALUES(village_name),
       preferred_language = VALUES(preferred_language)`,
    [userId, profile.fullName, profile.village, profile.preferredLanguage],
  );
  return getUser(userId);
}

export async function updateUserName(userId: string, fullName: string): Promise<AuthenticatedUser> {
  await pool.execute(
    `INSERT INTO user_profiles (user_id, full_name)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)`,
    [userId, fullName],
  );
  return getUser(userId);
}
