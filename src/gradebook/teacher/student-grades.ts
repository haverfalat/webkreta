import { createApiError } from '../../errors.js';
import type { RecordData, TeacherStudentGradesOptions, Transport } from '../../types/index.js';
import { createGridResource } from '../grid.js';
import { teacherEndpoints as paths } from './endpoints.js';

export function createStudentGrades(
  http: Transport,
  studentGroups: (id: string | number) => Promise<RecordData[]>,
) {
  async function studentGrades(
    studentId: string | number,
    options: TeacherStudentGradesOptions = {},
  ): Promise<RecordData[]> {
    const sid = String(studentId);
    const {
      classId,
      oktatasiNevelesiFeladatId: requestedEducationTaskId,
      tanuloCsoportId: requestedGroupId,
      isOsztalyAtlagMegjelenik = false,
      limit,
      page,
      pageSize = 100,
      ...gridOptions
    } = options;
    let oktatasiNevelesiFeladatId = requestedEducationTaskId;
    let tanuloCsoportId = requestedGroupId;
    if (limit === 0) return [];
    if (oktatasiNevelesiFeladatId == null || tanuloCsoportId == null) {
      const groups = await studentGroups(sid);
      const candidates = groups.filter(
        (row) => row.ID != null && row.OktatasiNevelesiFeladatId != null,
      );
      const chosen =
        classId != null
          ? candidates.find((row) => String(row.OsztalyCsoportId) === String(classId))
          : (candidates.find((row) => !String(row.Nev ?? '').includes(' ')) ?? candidates[0]);
      if (!chosen)
        throw createApiError(200, paths.studentGrids.groups(), 'No class group found for student');
      oktatasiNevelesiFeladatId ??= String(chosen.OktatasiNevelesiFeladatId);
      tanuloCsoportId ??= String(chosen.ID);
    }
    return createGridResource(http, paths.studentGrades, {
      data: {
        tanuloId: sid,
        oktatasiNevelesiFeladatId: String(oktatasiNevelesiFeladatId),
        isOsztalyAtlagMegjelenik: isOsztalyAtlagMegjelenik ? 'True' : 'False',
        tanuloCsoportId,
      },
    })({
      ...gridOptions,
      ...(page === undefined ? {} : { page }),
      pageSize,
      ...(limit === undefined ? {} : { limit }),
    });
  }
  return studentGrades;
}
