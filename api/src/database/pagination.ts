import { HttpError } from '../errors/http-error.js';

export function paginationSql(limit: number, offset: number): string {
  if (
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > 100 ||
    !Number.isSafeInteger(offset) ||
    offset < 0 ||
    offset > 100_000
  ) {
    throw new HttpError(400, 'INVALID_PAGINATION', 'The pagination values are invalid.');
  }

  return `LIMIT ${limit} OFFSET ${offset}`;
}
