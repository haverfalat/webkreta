import type {
  GridReadOptions,
  Query,
  TeacherStudent,
  TeacherStudentPersonalData,
  TeacherStudentsOptions,
  Transport,
} from '../../types/index.js';
import { labelValueFields, parsedData } from '../../utils/html.js';
import { nullableText } from '../../utils/records.js';
import { createGridResource } from '../grid.js';
import { normalizeStudentPersonalData } from './personal-data.mapper.js';
import { teacherEndpoints as paths } from './endpoints.js';
import { createStudentGrades } from './student-grades.js';
import { createTaughtStudents } from './taught-students.js';

export function createTeacherStudents(http: Transport) {
  async function students(options: TeacherStudentsOptions): Promise<TeacherStudent[]> {
    if (options.classId == null) throw new TypeError('classId is required');
    const rows = await createGridResource(http, paths.students, {
      data: { OsztalyCsoportID: String(options.classId) },
    }).all();
    return rows.map((row) =>
      parsedData({
        source: row,
        id: String(row.ID ?? ''),
        name: String(row.TanuloNev ?? ''),
        nameWithoutTitle: String(row.TanuloNevElotagNelkul ?? row.TanuloNev ?? ''),
        classId: nullableText(row.OsztalyCsoportId),
        className: nullableText(row.OsztalyCsoportNev),
      }),
    );
  }
  const taughtStudents = createTaughtStudents(http);
  function studentGrid(name: keyof typeof paths.studentGrids) {
    return (studentId: string | number, options: GridReadOptions = {}) => {
      const sid = encodeURIComponent(String(studentId));
      const extra: Query =
        name === 'notes'
          ? { tanuloId: sid, sort: 'EsemenyDatuma-desc' }
          : name === 'communityService'
            ? { tanuloId: sid, sort: 'IntervallumKezdete-desc' }
            : {};
      const data =
        name === 'groups'
          ? { TanuloId: String(studentId), FeladatKategoriaId: '7553', MegNemAktivOsztalyok: false }
          : {};
      return createGridResource(http, paths.studentGrids[name](sid), { data, query: extra }).all(
        options,
      );
    };
  }
  const studentGroups = studentGrid('groups');
  const studentGrades = createStudentGrades(http, studentGroups);
  async function studentPersonalData(
    studentId: string | number,
  ): Promise<TeacherStudentPersonalData> {
    const sid = String(studentId);
    const html = await http.text(paths.studentPersonalData, {
      query: { Id: sid, PartialViewName: 'Info_SzemelyesAdat_Tab' },
      headers: { Accept: 'text/html, */*', 'X-Requested-With': 'XMLHttpRequest' },
    });
    return normalizeStudentPersonalData(sid, labelValueFields(html, 'SzemelyesAdatokModel_'));
  }
  const student = {
    absences: studentGrid('absences'),
    certificates: studentGrid('certificates'),
    guardians: studentGrid('guardians'),
    exemptions: studentGrid('exemptions'),
    contacts: studentGrid('contacts'),
    groups: studentGroups,
    grades: studentGrades,
    personalData: studentPersonalData,
    notes: studentGrid('notes'),
    communityService: studentGrid('communityService'),
  };

  return { students, taughtStudents, student };
}
