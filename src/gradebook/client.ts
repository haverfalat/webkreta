import type { AccountRole, Transport } from '../types/index.js';
import { createCalendar } from './calendar.js';
import { createSchoolClient } from './school.js';
import { createStudentClient } from './student/client.js';
import { createTeacher } from './teacher/client.js';

export function createGradebookClient(http: Transport, role?: AccountRole) {
  const student = createStudentClient(http);
  const teacher = createTeacher(http);
  const calendar = createCalendar(student.api, teacher, role);

  return {
    api: {
      ...student.api,
      ...createSchoolClient(http),
      ...calendar,
      teacherId: teacher.id,
      teachers: teacher.teachers,
      students: teacher.students,
      taughtStudents: teacher.taughtStudents,
      rooms: teacher.rooms,
      classes: teacher.classes,
      classesByGrade: teacher.classesByGrade,
      classGroups: teacher.classGroups,
      curriculum: teacher.curriculum,
      curriculumSubjects: teacher.subjects,
      studentAbsences: teacher.student.absences,
      studentCertificates: teacher.student.certificates,
      studentGuardians: teacher.student.guardians,
      studentExemptions: teacher.student.exemptions,
      studentContacts: teacher.student.contacts,
      studentGroups: teacher.student.groups,
      studentGrades: teacher.student.grades,
      studentPersonalData: teacher.student.personalData,
      studentNotes: teacher.student.notes,
      studentCommunityService: teacher.student.communityService,
    },
    reset() {
      student.reset();
      teacher.reset();
    },
  };
}
