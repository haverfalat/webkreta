import { createApiError } from '../errors.js';
import type {
  Lookup,
  NativeLookup,
  ClassRoomTimetableOptions,
  GridReadOptions,
  Query,
  TeacherLookup,
  TeacherStudent,
  TeacherStudentsOptions,
  TeacherTimetableEntry,
  TeacherTimetableOptions,
  TimetableEvent,
  Transport,
} from '../types/index.js';
import { schoolToday } from '../utils/dates.js';
import { parsedData, plainText } from '../utils/html.js';
import { nullableText } from '../utils/records.js';
import { createGridResource } from './grid.js';
import { normalizeLookup } from './lookups.mapper.js';
import { normalizeTimetable } from './timetable.mapper.js';

const paths = {
  page: '/Orarend/TanariOrarend',
  timetable: '/api/CalendarApi/GetTanariOrarendOrarendiorakEsTanorak',
  search: '/api/CalendarApi/GetOrarendKereso',
  teachers: '/api/ComboBoxHelperApi/GetTanar',
  classGroups: '/api/ComboBoxHelperApi/GetTanitottOsztalyCsoportListByTanarIdOrderByEvfolyam',
  subjects: '/api/TanmenetApi/GetTantargyList',
  classes: '/api/ComboBoxHelperApi/GetTanarNemTanitottFoglalkozasList',
  rooms: '/api/ComboBoxHelperApi/GetTeremList',
  classesByGrade: '/api/ComboBoxHelperApi/GetOsztalyCsoportListByEvfolyam',
  curriculum: '/api/TanmenetApi/GetTanmenetGrid',
  studentGrids: {
    absences: (id: string) => `/api/TanuloApi/GetMulasztasokGrid/${id}`,
    certificates: (id: string) => `/api/TanuloApi/GetIgazolasokGrid/${id}`,
    guardians: (id: string) => `/api/TanuloApi/GetGondviselokGrid/${id}`,
    exemptions: (id: string) => `/api/TanuloApi/GetFelmentesekGrid/${id}`,
    contacts: (id: string) => `/api/TanuloApi/GetElerhetosegCimGrid/${id}`,
    groups: (id: string) => `/api/TanuloApi/GetOsztalyCsoportGrid`,
    notes: (id: string) => `/api/BeirasokApi/GetBeirasokReszletekGrid`,
    communityService: (id: string) =>
      `/api/KozossegiSzolgalatokApi/GetKozossegiSzolgalatokReszletekGrid`,
  },
  students: '/api/TanarNemTanitottTanulokApi/GetTanarNemTanitottTanulokGrid',
} as const;

function checkDate(value: string): void {
  if (!/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value) || !Number.isFinite(Date.parse(value)))
    throw new TypeError('Use an ISO date, for example 2026-10-19');
}

export function normalizeTeacherEvent(event: TimetableEvent): TeacherTimetableEntry {
  const base = normalizeTimetable(event);
  const lines = plainText(event.title)
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  const head = lines[0] ?? '';
  const subject = base.subject;
  const cut = subject && head.startsWith(subject + ' - ') ? subject.length + 3 : -1;
  const group = cut >= 0 ? head.slice(cut) : head.includes(' - ') ? head.split(' - ').pop()! : null;
  const record = event as Record<string, unknown>;
  const { teacher: _teacher, ...rest } = base;
  return parsedData({
    ...rest,
    source: event,
    start: nullableText(record.orarendViewStart) ?? rest.start,
    end: nullableText(record.orarendViewEnd) ?? rest.end,
    group: group || null,
    room: lines.length >= 3 ? lines[1]! : lines.length === 2 ? lines[1]! : null,
    teacher: lines.length >= 3 ? lines[lines.length - 1]! : null,
    date: nullableText(record.datum),
    startTime: nullableText(record.OraKezdete),
    endTime: nullableText(record.OraVege),
    weekPattern: nullableText(record.hetirend),
    color: nullableText(record.color),
  });
}

export function createTeacher(http: Transport) {
  let cachedId: Promise<string> | undefined;

  function id(): Promise<string> {
    cachedId ??= http
      .text(paths.page)
      .then((html) => {
        const match = /setCalendarTanarId\(\s*["'](\d+)["']\s*\)/.exec(html);
        if (!match)
          throw createApiError(200, paths.page, 'Teacher ID not found; is this a teacher account?');
        return match[1]!;
      })
      .catch((error: unknown) => {
        cachedId = undefined;
        throw error;
      });
    return cachedId;
  }

  async function events(
    path: string,
    options: TeacherTimetableOptions,
    teacherId: string,
    filter: Query = {},
  ) {
    checkDate(options.start);
    checkDate(options.end ?? options.start);
    if (Date.parse(options.end ?? options.start) < Date.parse(options.start))
      throw new TypeError('end must be on or after start');
    const rows = await http.json<TimetableEvent[]>(path, {
      query: {
        tanarId: teacherId,
        osztalyCsoportId: -1,
        tanuloId: -1,
        teremId: -1,
        kellCsengetesiRendMegjelenites: true,
        csakOrarendiOra: false,
        kellTanoranKivuliFoglalkozasok: false,
        kellTevekenysegek: false,
        kellTanevRendje: true,
        szuresTanevRendjeAlapjan: false,
        kellOraTemaTooltip: true,
        start: options.start,
        end:
          options.end ??
          new Date(Date.parse(options.start) + 86_400_000).toISOString().slice(0, 10),
        ...filter,
        ...options.query,
      },
    });
    return rows.map(normalizeTeacherEvent);
  }

  async function timetable(options: TeacherTimetableOptions = { start: schoolToday() }) {
    const teacherId = options.teacherId != null ? String(options.teacherId) : await id();
    return events(options.teacherId != null ? paths.search : paths.timetable, options, teacherId);
  }
  async function search(options: TeacherTimetableOptions) {
    if (options.teacherId == null) throw new TypeError('teacherId is required');
    return events(paths.search, options, String(options.teacherId));
  }
  async function byFilter(filter: Query, options: ClassRoomTimetableOptions) {
    return events(paths.search, options, '-1', filter);
  }
  const classTimetable = (options: ClassRoomTimetableOptions) => {
    if (options.classId == null) throw new TypeError('classId is required');
    return byFilter({ osztalyCsoportId: options.classId }, options);
  };
  const roomTimetable = (options: ClassRoomTimetableOptions) => {
    if (options.roomId == null) throw new TypeError('roomId is required');
    return byFilter({ teremId: options.roomId }, options);
  };
  async function lookup(path: string, query: Query = {}): Promise<Lookup[]> {
    const rows = await http.json<NativeLookup[]>(path, {
      query: { 'filter[logic]': 'and', ...query },
    });
    return rows.map(normalizeLookup);
  }
  async function students(options: TeacherStudentsOptions): Promise<TeacherStudent[]> {
    if (options.classId == null) throw new TypeError('classId is required');
    const rows: Record<string, unknown>[] = [];
    for (let page = 1; page <= 100; page++) {
      const res = await http.json<{ Data: Record<string, unknown>[] | null; Total: number }>(
        paths.students,
        {
          query: {
            sort: '',
            page,
            pageSize: 100,
            group: '',
            filter: '',
            data: JSON.stringify({ OsztalyCsoportID: String(options.classId) }),
            _: Date.now(),
          },
        },
      );
      const data = res.Data ?? [];
      rows.push(...data);
      if (!data.length || rows.length >= res.Total) break;
    }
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
  const student = {
    absences: studentGrid('absences'),
    certificates: studentGrid('certificates'),
    guardians: studentGrid('guardians'),
    exemptions: studentGrid('exemptions'),
    contacts: studentGrid('contacts'),
    groups: studentGrid('groups'),
    notes: studentGrid('notes'),
    communityService: studentGrid('communityService'),
  };
  async function teachers(): Promise<TeacherLookup[]> {
    return (await lookup(paths.teachers)).map((row) =>
      parsedData({ ...row, teacherName: row.name.replace(/\s*\([^()]*\)\s*$/, '').trim() }),
    );
  }

  return {
    reset: () => {
      cachedId = undefined;
    },
    id,
    timetable,
    search,
    classTimetable,
    roomTimetable,
    teachers,
    students,
    student,
    rooms: () => lookup(paths.rooms),
    classesByGrade: () => lookup(paths.classesByGrade),
    curriculum: createGridResource(http, paths.curriculum),
    classes: () => lookup(paths.classes),
    classGroups: () => lookup(paths.classGroups),
    subjects: () => lookup(paths.subjects),
  };
}
