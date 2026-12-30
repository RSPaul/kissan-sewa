import { describe, expect, it } from 'vitest';
import { paginationSql } from '../src/database/pagination.js';

describe('paginationSql', () => {
  it('formats valid pagination integers for SQL', () => {
    expect(paginationSql(50, 100)).toBe('LIMIT 50 OFFSET 100');
  });

  it('rejects values that are not within the supported pagination bounds', () => {
    expect(() => paginationSql(1.5, 0)).toThrow('pagination values are invalid');
    expect(() => paginationSql(101, 0)).toThrow('pagination values are invalid');
    expect(() => paginationSql(50, 100_001)).toThrow('pagination values are invalid');
  });
});
