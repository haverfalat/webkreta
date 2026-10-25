import type {
  DktAssignment,
  DktAssignmentsOptions,
  DktRequest,
  ListOptions,
} from '../types/index.js';
import { limit, newestFirst } from '../utils/collections.js';
import { record, records } from '../utils/records.js';
import {
  normalizeAssignment,
  normalizeElearningAssignment,
  normalizeLanguageAssignment,
  normalizeTodo,
} from './assignments.mapper.js';
import { endpoints } from './endpoints.js';

export async function assignments(
  request: DktRequest,
  options: DktAssignmentsOptions = {},
): Promise<DktAssignment[]> {
  const kinds =
    options.kind === 'all'
      ? (['homework', 'classwork'] as const)
      : ([options.kind ?? 'homework'] as const);
  const groups = await Promise.all(
    kinds.map(async (kind) =>
      records(await request(endpoints.assignments[kind])).map((row) =>
        normalizeAssignment(row, kind),
      ),
    ),
  );
  let result = groups.flat();
  if (options.subject)
    result = result.filter(
      (row) => row.subject.toLocaleLowerCase('hu') === options.subject!.toLocaleLowerCase('hu'),
    );

  return limit(
    newestFirst(result, (row) => row.assignedAt),
    options,
  );
}

export async function assignment(
  request: DktRequest,
  assignmentId: string | number,
  kind: 'homework' | 'classwork' = 'homework',
): Promise<DktAssignment> {
  return normalizeAssignment(record(await request(endpoints.assignment(assignmentId, kind))), kind);
}

export async function homework(request: DktRequest, options: ListOptions = {}) {
  return assignments(request, { ...options, kind: 'homework' });
}

export async function classwork(request: DktRequest, options: ListOptions = {}) {
  return assignments(request, { ...options, kind: 'classwork' });
}

export async function languageAssignments(request: DktRequest, options: ListOptions = {}) {
  return limit(
    records(await request(endpoints.languageAssignments, undefined, {})).map(
      normalizeLanguageAssignment,
    ),
    options,
  );
}

export async function elearning(request: DktRequest, options: ListOptions = {}) {
  return limit(
    records(await request(endpoints.elearning)).map(normalizeElearningAssignment),
    options,
  );
}

export async function todos(
  request: DktRequest,
  options: { kind?: 'homework' | 'classwork' | 'language' | 'elearning' } = {},
) {
  const paths = endpoints.todos;
  const kinds = options.kind ? [options.kind] : (Object.keys(paths) as (keyof typeof paths)[]);
  const groups = await Promise.all(
    kinds.map(async (kind) =>
      records(await request(endpoints.todos[kind])).map((row) => normalizeTodo(row, kind)),
    ),
  );
  return groups.flat();
}
