import type {
  GradeEntry,
  GradeSubject,
  GradeSubjectSummary,
  GradesOptions,
  GridOptions,
  GridResponse,
  StudentContext,
  Transport,
} from '../../types/index.js';
import { parsedData } from '../../utils/html.js';
import { text } from '../../utils/records.js';
import { endpoints } from '../endpoints.js';
import {
  normalizeDetailedGrade,
  normalizeGradeSubject,
  parseGradeEntries,
  parseStudentContext,
} from './grades.mapper.js';
import { selectGrades, validateGradesOptions } from './grades.options.js';
import { gridQuery, gridRows, iterateGrid } from '../grid.js';

export function createGrades(http: Transport) {
  let contextPromise: Promise<StudentContext> | undefined;

  function invalidate(): void {
    contextPromise = undefined;
  }

  async function context(refresh = false): Promise<StudentContext> {
    if (refresh) contextPromise = undefined;
    if (!contextPromise)
      contextPromise = loadContext().catch((e) => {
        contextPromise = undefined;
        throw e;
      });
    return contextPromise;
  }

  async function loadContext(): Promise<StudentContext> {
    return parseStudentContext(await http.text(endpoints.gradesPage));
  }

  async function list(options: GridOptions = {}): Promise<GridResponse<GradeSubject>> {
    const student = await context();
    return http.json(endpoints.grades, {
      query: gridQuery(options, {
        data: {
          tanuloId: student.studentId,
          oktatasiNevelesiFeladatId: student.educationTaskId,
          isOsztalyAtlagMegjelenik: 'True',
          ...(student.groupId ? { tanuloCsoportId: student.groupId } : {}),
        },
      }),
    });
  }

  async function rows(options: GridOptions = {}): Promise<GradeSubject[]> {
    return gridRows(await list(options));
  }

  async function allRows(options: GridOptions = {}): Promise<GradeSubject[]> {
    const result: GradeSubject[] = [];
    for await (const row of iterateGrid(list, options)) result.push(row);
    return result;
  }

  async function rawBySubject(
    subjectId: string | number,
    options: GridOptions = {},
  ): Promise<GridResponse> {
    const student = await context();
    return http.json(endpoints.subjectGrades, {
      query: {
        ...gridQuery(options),
        TantargyId: subjectId,
        OktatasiNevelesiFeladatId: student.educationTaskId,
      },
    });
  }
  async function entries(options: GridOptions = {}): Promise<GradeEntry[]> {
    return (await allRows(options)).flatMap(parseGradeEntries);
  }
  async function subjects(): Promise<GradeSubjectSummary[]> {
    return (await allRows())
      .filter((row) => row.TantargyId !== null && row.ID !== 0)
      .map(normalizeGradeSubject);
  }
  async function bySubject(
    subjectId: string | number,
    options: Omit<GradesOptions, 'subjectId'> = {},
  ) {
    validateGradesOptions(options);
    if (options.limit === 0) return [];
    const subject = (await allRows()).find(
      (row) => String(row.TantargyId ?? row.ID) === String(subjectId),
    );
    return selectGrades(await detailedEntries(subjectId, subject), options);
  }
  async function detailedEntries(
    subjectId: string | number,
    subject?: GradeSubject,
  ): Promise<GradeEntry[]> {
    const badges = new Map(
      (subject ? parseGradeEntries(subject) : []).map((grade) => [grade.id, grade]),
    );
    const result: GradeEntry[] = [];
    for await (const row of iterateGrid((page) => rawBySubject(subjectId, page))) {
      const badge = badges.get(text(row.ID));
      result.push(normalizeDetailedGrade(row, subjectId, subject, badge));
    }
    return result;
  }
  async function details() {
    const subjects = (await allRows()).filter((row) => row.TantargyId !== null && row.ID !== 0);
    return Promise.all(
      subjects.map(async (row) => ({
        subject: normalizeGradeSubject(row),
        grades: selectGrades(await detailedEntries(row.TantargyId ?? row.ID, row), {}),
      })),
    );
  }
  async function getGrades(options: GradesOptions = {}): Promise<GradeEntry[]> {
    validateGradesOptions(options);
    if (options.limit === 0) return [];
    return selectGrades(await entries(), options);
  }

  return Object.assign(getGrades, {
    invalidate,
    context,
    list: async (options: GridOptions = {}) => parsedData(await list(options)),
    rows: async (options: GridOptions = {}) => parsedData(await rows(options)),
    bySubject,
    entries,
    details,
    subjects,
  });
}
