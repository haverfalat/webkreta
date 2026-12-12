import type {
  TeacherTaughtStudent,
  TeacherTaughtStudentsOptions,
  Transport,
} from '../../types/index.js';
import { parsedData } from '../../utils/html.js';
import { nullableText } from '../../utils/records.js';
import { createGridResource } from '../grid.js';
import { teacherEndpoints as paths } from './endpoints.js';

export function createTaughtStudents(http: Transport) {
  async function taughtStudents(
    options: TeacherTaughtStudentsOptions = {},
  ): Promise<TeacherTaughtStudent[]> {
    const rows = await createGridResource(http, paths.taughtStudents, {
      data: { CsakBukasraAllok: options.onlyFailures === true },
    }).all();
    const result = new Map<string, TeacherTaughtStudent>();
    for (const row of rows) {
      const id = String(row.ID ?? '');
      if (!id) continue;
      const groupName = nullableText(row.FoglalkozasNev);
      const classId = nullableText(row.OsztalyCsoportId);
      const subjectId = nullableText(row.TantargyId);
      const subjectName = nullableText(row.TantargyNev);
      const type = nullableText(row.Tipus_DNAME);
      let student = result.get(id);
      if (!student) {
        student = parsedData<TeacherTaughtStudent>({
          source: row,
          rows: [],
          id,
          name: String(row.TanuloNev ?? ''),
          nameWithoutTitle: String(row.TanuloNevElotagNelkul ?? row.TanuloNev ?? ''),
          classId,
          className: groupName,
          groups: [],
          subjects: [],
          types: [],
        });
        result.set(id, student);
      }
      student.rows.push(row);
      if (groupName && !student.groups.includes(groupName)) student.groups.push(groupName);
      if (
        subjectName &&
        !student.subjects.some(
          (subject) => subject.id === subjectId && subject.name === subjectName,
        )
      )
        student.subjects.push({ id: subjectId, name: subjectName });
      if (type && !student.types.includes(type)) student.types.push(type);
      if (
        groupName &&
        (!student.className ||
          (!groupName.includes(' ') && student.className.includes(' ')) ||
          groupName.length < student.className.length)
      ) {
        student.classId = classId;
        student.className = groupName;
      }
    }
    return [...result.values()];
  }
  return taughtStudents;
}
