import { randomUUID } from 'node:crypto';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { pool, inTransaction } from '../../database/pool.js';
import { paginationSql } from '../../database/pagination.js';
import { HttpError } from '../../errors/http-error.js';

export interface AdminUser {
  id: string;
  phoneNumber: string;
  accountStatus: 'active' | 'suspended' | 'closed';
  verificationStatus: 'unverified' | 'pending' | 'verified' | 'rejected';
  fullName: string | null;
  village: string | null;
  createdAt: string;
}

export interface EquipmentTypeCommission {
  equipmentType: string;
  percentage: number | null;
}

interface AdminUserRow extends RowDataPacket {
  id: string;
  phone_number: string;
  account_status: AdminUser['accountStatus'];
  verification_status: AdminUser['verificationStatus'];
  full_name: string | null;
  village_name: string | null;
  created_at_utc: Date;
}

interface CommissionRow extends RowDataPacket {
  equipment_type: string;
  commission_percentage: number | null;
}

export async function listAdminUsers(limit: number, offset: number): Promise<AdminUser[]> {
  const [rows] = await pool.execute<AdminUserRow[]>(
    `SELECT u.id, u.phone_number, u.account_status, u.verification_status,
            p.full_name, p.village_name, u.created_at_utc
     FROM users u
     LEFT JOIN user_profiles p ON p.user_id = u.id
     LEFT JOIN admin_accounts a ON a.user_id = u.id
     WHERE a.user_id IS NULL AND u.phone_number IS NOT NULL
     ORDER BY u.created_at_utc DESC, u.id
     ${paginationSql(limit, offset)}`,
    [],
  );
  return rows.map((row) => ({
    id: row.id,
    phoneNumber: row.phone_number,
    accountStatus: row.account_status,
    verificationStatus: row.verification_status,
    fullName: row.full_name,
    village: row.village_name,
    createdAt: row.created_at_utc.toISOString(),
  }));
}

export async function getApplicationOnline(): Promise<boolean> {
  const [rows] = await pool.execute<RowDataPacket[]>(
    "SELECT setting_value FROM application_settings WHERE setting_key = 'application_online' LIMIT 1",
  );
  const value = rows[0]?.['setting_value'];
  if (value !== 'true' && value !== 'false') {
    throw new HttpError(503, 'APPLICATION_STATUS_UNAVAILABLE', 'Application availability is not configured.');
  }
  return value === 'true';
}

export async function updateApplicationOnline(userId: string, online: boolean): Promise<void> {
  await inTransaction(async (connection) => {
    const [result] = await connection.execute<ResultSetHeader>(
      `UPDATE application_settings
       SET setting_value = ?, updated_by_user_id = ?
       WHERE setting_key = 'application_online'`,
      [String(online), userId],
    );
    if (result.affectedRows !== 1) {
      throw new HttpError(503, 'APPLICATION_STATUS_UNAVAILABLE', 'Application availability is not configured.');
    }
    await connection.execute(
      `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, metadata)
       VALUES (?, 'application.availability_changed', 'application_settings', 'application_online',
               JSON_OBJECT('online', ?))`,
      [userId, online],
    );
  });
}

export async function listEquipmentTypeCommissions(): Promise<EquipmentTypeCommission[]> {
  const [rows] = await pool.execute<CommissionRow[]>(
    `SELECT equipment_types.equipment_type,
            MAX(commission.rate_value) AS commission_percentage
     FROM (
       SELECT DISTINCT equipment_type_label AS equipment_type FROM equipment_listings
       UNION
       SELECT name AS equipment_type FROM equipment_categories WHERE is_active = TRUE
     ) equipment_types
     LEFT JOIN equipment_categories category
       ON LOWER(category.name) = LOWER(equipment_types.equipment_type)
     LEFT JOIN commission_settings commission
       ON commission.category_id = category.id
       AND commission.village_id IS NULL
       AND commission.rate_type = 'percentage'
       AND commission.is_active = TRUE
       AND commission.effective_from_utc <= UTC_TIMESTAMP(3)
       AND (commission.effective_to_utc IS NULL OR commission.effective_to_utc > UTC_TIMESTAMP(3))
     GROUP BY equipment_types.equipment_type
     ORDER BY LOWER(equipment_types.equipment_type)`,
  );
  return rows.map((row) => ({
    equipmentType: row.equipment_type,
    percentage: row.commission_percentage,
  }));
}

export async function updateEquipmentTypeCommission(
  userId: string,
  equipmentTypeInput: string,
  percentage: number,
): Promise<void> {
  const equipmentType = equipmentTypeInput.trim();
  await inTransaction(async (connection) => {
    const [categoryRows] = await connection.execute<RowDataPacket[]>(
      'SELECT id FROM equipment_categories WHERE LOWER(name) = LOWER(?) LIMIT 1 FOR UPDATE',
      [equipmentType],
    );

    let categoryId: number;
    if (categoryRows[0]) {
      categoryId = Number(categoryRows[0]['id']);
      await connection.execute(
        'UPDATE equipment_categories SET is_active = TRUE WHERE id = ?',
        [categoryId],
      );
    } else {
      const code = `custom-${randomUUID()}`;
      const [result] = await connection.execute<ResultSetHeader>(
        'INSERT INTO equipment_categories (code, name) VALUES (?, ?)',
        [code, equipmentType],
      );
      categoryId = Number(result.insertId);
    }

    await connection.execute(
      `UPDATE commission_settings
       SET is_active = FALSE, effective_to_utc = UTC_TIMESTAMP(3)
       WHERE category_id = ? AND village_id IS NULL AND is_active = TRUE`,
      [categoryId],
    );
    await connection.execute(
      `INSERT INTO commission_settings
         (category_id, rate_type, rate_value, effective_from_utc, created_by_user_id)
       VALUES (?, 'percentage', ?, UTC_TIMESTAMP(3), ?)`,
      [categoryId, percentage, userId],
    );
    await connection.execute(
      `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, metadata)
       VALUES (?, 'commission.updated', 'equipment_category', ?, JSON_OBJECT('percentage', ?))`,
      [userId, String(categoryId), percentage],
    );
  });
}
