import type { GradeEntry, GradesOptions } from '../../types/index.js';
import { limit, uniqueBy, validateLimit } from '../../utils/collections.js';
import { compareDates, isCalendarDate } from '../../utils/dates.js';

export function validateGradesOptions({ limit, order, since, until }: GradesOptions): void {
  validateLimit(limit);
  if (order !== undefined && order !== 'newest' && order !== 'oldest')
    throw new TypeError('order must be newest or oldest');
  if ([since, until].some((value) => value !== undefined && !isCalendarDate(value)))
    throw new TypeError('Use an ISO calendar date for since and until');
  if (since && until && since > until) throw new TypeError('until must be on or after since');
}

export function selectGrades(entries: GradeEntry[], options: GradesOptions): GradeEntry[] {
  const { subjectId, since, until, order } = options;
  const direction = order === 'oldest' ? 1 : -1;
  const grades = uniqueBy(entries, (grade) => grade.id)
    .filter(
      (grade) =>
        (subjectId === undefined || String(grade.subjectId) === String(subjectId)) &&
        (!since || (grade.date !== null && grade.date >= since)) &&
        (!until || (grade.date !== null && grade.date <= until)),
    )
    .sort(
      (a, b) =>
        compareDates(a.date, b.date, order) ||
        direction * a.id.localeCompare(b.id, undefined, { numeric: true }),
    );
  return limit(grades, options);
}
