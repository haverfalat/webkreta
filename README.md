# webkreta

An unofficial, read-only KRÉTA student API wrapper based on the web api for JavaScript and TypeScript.

Requires **Node.js 22 or later**. ESM only. TypeScript declarations are included.

## Table of contents

- [Installation](#installation)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [Authentication](#authentication)
- [Grades](#grades)
- [Timetable and homework](#timetable-and-homework)
- [Other gradebook resources](#other-gradebook-resources)
- [Teacher accounts](#teacher-accounts)
- [Lookups](#lookups)
- [Documents and benefits](#documents-and-benefits)
- [DKT](#dkt)
- [e-ügyintézés](#e-ügyintézés)
- [Results and dates](#results-and-dates)
- [Pagination and advanced access](#pagination-and-advanced-access)
- [File downloads](#file-downloads)
- [Sessions](#sessions)
- [Errors](#errors)
- [TypeScript](#typescript)
- [Scope and availability](#scope-and-availability)

## Installation

```sh
npm install webkreta
```

## Quick start

```js
import { createClient } from 'webkreta';

const client = createClient({ institute: 'your-school-subdomain' });

await client.login({
  username: 'YOUR_USERNAME',
  password: 'YOUR_PASSWORD',
});

console.log(await client.grades({ limit: 10 }));
console.log(await client.timetable());
console.log(await client.homework());
console.log(await client.dkt.assignments());
console.log(await client.eugyintezes.messages());
```

The wrapper resolves student context and service addresses, parses responses, and follows supported pagination internally. DKT and e-ügyintézés establish their service sessions when first used.

## Configuration

```js
const client = createClient({
  institute: 'your-school-subdomain',
  timeout: 30_000,
  fetch: globalThis.fetch,
});
```

| Option      | Type           | Default            | Description                                                     |
| ----------- | -------------- | ------------------ | --------------------------------------------------------------- |
| `institute` | `string`       | Required           | School subdomain code. For `example.e-kreta.hu`, use `example`. |
| `timeout`   | `number`       | `30000`            | Positive timeout in milliseconds per HTTP request.              |
| `fetch`     | `typeof fetch` | `globalThis.fetch` | Optional standard fetch implementation.                         |

Configuration and credentials are supplied by your application. The package does not read `.env` or other configuration files.

## Authentication

```js
await client.login({
  username: 'YOUR_USERNAME',
  password: 'YOUR_PASSWORD',
  totpSecret: 'YOUR_BASE32_SECRET',
});
```

Omit `totpSecret` when two-factor authentication is disabled. Alternatively, provide `otp` with the current six-digit code or a function that returns it.

| Login option    | Type                                          | Description                                       |
| --------------- | --------------------------------------------- | ------------------------------------------------- |
| `username`      | `string`                                      | Required username.                                |
| `password`      | `string`                                      | Required password.                                |
| `totpSecret`    | `string`                                      | Optional Base32 TOTP secret; spaces are accepted. |
| `otp`           | `string` or `() => string \| Promise<string>` | Optional verification code or code provider.      |
| `rememberLogin` | `boolean`                                     | Defaults to `false`.                              |
| `trustDevice`   | `boolean`                                     | Defaults to `false`.                              |

`login()` resolves to the client. Passwords and TOTP secrets are not saved in session files or retained for automatic login replay.

The package also exports `generateTotp(secret, timestamp?, digits?, period?)`. It returns a SHA-1 TOTP code; defaults are the current Unix timestamp in milliseconds, six digits, and a 30-second period.

## Grades

```js
const latest = await client.grades({ limit: 5 });
const subjects = await client.grades.subjects();
const subjectId = subjects[0]?.id;

if (subjectId !== undefined) {
  const grades = await client.grades.bySubject(subjectId, {
    since: '2026-10-01',
    order: 'newest',
  });
  console.log(grades);
}
```

| Method                           | Returns                                                                              |
| -------------------------------- | ------------------------------------------------------------------------------------ |
| `grades(options?)`               | Parsed grades from the subject-summary grid.                                         |
| `grades.subjects()`              | Subject IDs, names, averages, class averages, average percentages, and grade counts. |
| `grades.bySubject(id, options?)` | Grades from the detailed-grade endpoint for one subject.                             |
| `grades.details()`               | An array of `{ subject, grades }`, with detailed grades for every subject.           |

| Grade option | Description                                                  |
| ------------ | ------------------------------------------------------------ |
| `limit`      | Maximum number of grades; omitted means all matching grades. |
| `subjectId`  | Subject ID filter for `grades()`.                            |
| `since`      | Inclusive lower calendar-date bound, `YYYY-MM-DD`.           |
| `until`      | Inclusive upper calendar-date bound, `YYYY-MM-DD`.           |
| `order`      | `newest` by default, or `oldest`.                            |

`bySubject()` accepts the same options except `subjectId`.

A grade contains `id`, `subjectId`, `subject`, `period`, `value`, `displayValue`, `date`, `teacher`, `topic`, `mode`, `weightPercent`, and `source`. Numeric evaluations are numbers; text evaluations remain strings. Duplicate IDs are removed, and undated grades sort last in either order.

Detailed grades additionally populate metadata such as `recordedAt`, `updatedAt`, `percentage`, `type`, `typeId`, `lessonId`, and `deleted`. The summary endpoint does not supply all of this metadata; use `bySubject()` or `details()` when it is needed. `details()` makes detailed requests for each subject.

## Timetable and homework

```js
const range = { start: '2026-10-19', end: '2026-10-26' };

const lessons = await client.timetable(range);
const substitutions = await client.substitutions(range);
const cancellations = await client.cancellations(range);
const changes = await client.changes(range);
```

Without options, these methods read today in **Europe/Budapest**. When supplying options, `start` is required and `end` is exclusive; an omitted `end` defaults to the next calendar date. `query` can supply additional native calendar query parameters.

Timetable entries include subject, teacher, room, start/end times, topic, lesson number, substitution/cancellation flags, homework flags, assessment IDs/content, and online/digital lesson information.

| Method                     | Returns                                                                               |
| -------------------------- | ------------------------------------------------------------------------------------- |
| `timetable(options?)`      | Timetable entries for the requested range.                                            |
| `substitutions(options?)`  | Entries with substitution identifiers.                                                |
| `cancellations(options?)`  | Cancelled entries.                                                                    |
| `changes(options?)`        | Substitutions and cancellations.                                                      |
| `weeks()`                  | School-week choices with `id`, `name`, `selected`, and `group`.                       |
| `lesson(eventOrId, date?)` | A timetable entry with its linked homework array.                                     |
| `homework(options?)`       | Homework records with descriptions, deadlines, completion, and lesson/group metadata. |
| `lessons(options?)`        | Recorded lessons, dates, teachers, rooms, groups, and topics.                         |

To read homework for a timetable entry:

```js
const entries = await client.timetable();
const entry = entries.find((lesson) => lesson.hasHomework);

if (entry) {
  const detail = await client.lesson(entry);
  console.log(detail.homework);
}
```

The exported `isSubstitution(nativeEvent)` and `isCancelled(nativeEvent)` helpers inspect native calendar records. Normal timetable entries already expose `substitution` and `cancelled` flags.

When passing only an event ID, supply its date if it is not today: `client.lesson(id, '2026-10-19')`. The wrapper joins homework by event ID and lesson date.

`homework()` hides old homework by default. To include it:

```js
const allHomework = await client.homework({
  data: { RegiHaziFeladatokElrejtese: false },
});
```

## Other gradebook resources

| Method                                     | Returns                                                                      |
| ------------------------------------------ | ---------------------------------------------------------------------------- |
| `absences(options?)`                       | Absences, lesson numbers, types, and justification details.                  |
| `certificates(options?)`                   | Absence certificates with dates, type, and notes.                            |
| `assessments(options?)`                    | Announced assessments, subjects, teachers, dates, and titles.                |
| `notes(options?)`                          | Student notes with date, title, content, teacher, and type.                  |
| `notes.detail(id)`                         | One student note.                                                            |
| `communityService(options?)`               | Community-service locations, dates, hours, and notes.                        |
| `programs.lep(options?)`                   | LEP program records.                                                         |
| `programs.nep(options?)`                   | NEP program records.                                                         |
| `me()` or `profile()`                      | Student profile, class information, and notification contact details.        |
| `contacts(options?)`                       | Contact/address records, address components, type, and default flag.         |
| `institute(options?)`                      | Institution workplaces and their metadata.                                   |
| `institute.sites(workplaceId, options?)`   | Educational-task/site records for a workplace.                               |
| `noticeboard({ limit }?)`                  | Noticeboard entries; default limit 20.                                       |
| `noticeboard.entries(startIndex?, range?)` | A noticeboard batch; defaults are index 0 and range 10. Range must be 1–100. |

`profile.student()` is an alias for `profile()`, and `profile.contacts()` is the same resource as `contacts()`.

The grid-backed resources accept `limit` and the advanced grid options described under [pagination](#pagination-and-advanced-access). `noticeboard()` accepts `limit`; profile methods do not take grid options.

## Teacher accounts

Teacher accounts use `client.teacher`. It reads the same school pages the teacher web interface uses and is read-only.

```js
const lessons = await client.teacher.timetable({ start: '2026-12-07', end: '2026-12-12' });
const colleague = await client.teacher.search({
  teacherId: '123456',
  start: '2026-12-07',
  end: '2026-12-12',
});
const teachers = await client.teacher.teachers();
const groups = await client.teacher.classGroups();
```

| Method                              | Returns                                                                                                                                  |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `teacher.id()`                      | The signed-in teacher's ID, read from the teacher timetable page and cached.                                                             |
| `teacher.timetable(o?)`             | Own lessons for `{ start, end?, query? }` (defaults to today). With `teacherId`, uses the search.                                        |
| `teacher.search(o)`                 | Another teacher's lessons; `teacherId` is required.                                                                                      |
| `teacher.classTimetable(o)`         | Lessons of a class/group: `{ start, end?, classId }`.                                                                                    |
| `teacher.roomTimetable(o)`          | Lessons in a room: `{ start, end?, roomId }`.                                                                                            |
| `teacher.classes()`                 | All classes and groups of the school, including ones the teacher does not teach.                                                         |
| `teacher.students({ classId })`     | Class or group roster (`id`, `name`, `classId`, `className`; the rest is in `source`).                                                   |
| `teacher.rooms()`                   | All rooms as lookups (`id` works as `roomId`).                                                                                           |
| `teacher.classesByGrade()`          | All classes and groups by grade.                                                                                                         |
| `teacher.curriculum.all()`          | Curriculum plans (raw rows).                                                                                                             |
| `teacher.student.<name>(studentId)` | Raw grid rows for one student: `absences`, `certificates`, `guardians`, `exemptions`, `contacts`, `groups`, `notes`, `communityService`. |
| `teacher.teachers()`                | School teachers as lookups plus `teacherName` (the trailing identifier is removed).                                                      |
| `teacher.classGroups()`             | Classes and groups taught by the teacher.                                                                                                |
| `teacher.subjects()`                | Subjects available in the curriculum planner.                                                                                            |

`classTimetable` and `roomTimetable` use the same school timetable search endpoint with `osztalyCsoportId` / `teremId`. They are untested against a live account, and the package has no class or room list yet, so pass IDs you already know.

Teacher entries contain the usual timetable fields plus `group`, `room`, `teacher`, `date`, `startTime`, `endTime`, `weekPattern` and `color`. In the teacher view the native title is `subject - group`, room, teacher. `start` and `end` come from the calendar view times. `end` is exclusive, as in student timetables. `client.weeks()` lists the school year's weeks.

## Lookups

```js
const subjects = await client.lookups.subjects();
const teachers = await client.lookups.get('teachers');
```

Choices contain `id`, `name`, `selected`, `disabled`, `group`, and `source`.

`lookups.get(name, query?)` accepts these names:

| Name                 | Choices                   |
| -------------------- | ------------------------- |
| `subjects`           | Subjects.                 |
| `absenceTypes`       | Absence types.            |
| `certificateTypes`   | Certificate types.        |
| `schoolYears`        | Certificate school years. |
| `weekdays`           | Weekdays.                 |
| `studentGroups`      | Student classes/groups.   |
| `assessmentSubjects` | Assessment subjects.      |
| `teachers`           | Teachers.                 |
| `assessmentModes`    | Evaluation modes.         |

Shortcuts are available as `lookups.subjects()`, `lookups.absenceTypes()`, `lookups.certificateTypes()`, and `lookups.schoolYears()`.

## Documents and benefits

| Method                                             | Returns                                                                                                     |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `documents.digital(options?)`                      | Digital-document IDs, numbers, types, school years, publication times, download URLs, and availability.     |
| `documents.reports()`                              | `{ semesterAvailable, yearEndAvailable }`.                                                                  |
| `documents.downloadDigital(documentOrId)`          | A digital document as a file result. Accepts a document record or ID.                                       |
| `documents.downloadReport(kind)`                   | A `semester` or `yearEnd` report as a file result.                                                          |
| `documents.downloadCertificates(schoolYearId)`     | Certificates for a school year as a file result.                                                            |
| `benefits(type?)` or `benefits.information(type?)` | Benefit information as `{ type, fields, tables, text }`. The default native type is `szakkepzesi_juttatas`. |
| `benefits.view(type)`                              | A parsed benefit view.                                                                                      |

Benefit view types are `vocational`, `careerStart`, `apaczai`, and `cadet`. File methods require a document/report available to the account.

## DKT

```js
const homework = await client.dkt.homework({ limit: 10 });
const assignments = await client.dkt.assignments({ kind: 'all' });
const workspaces = await client.dkt.workspaces();
const materials = await client.dkt.materials({
  scope: 'global',
  search: 'matematika',
  limit: 10,
});
```

### Identity, workspaces, and assignments

| Method                                                           | Returns                                                                                                                                        |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `dkt.me()`                                                       | Student identity, institution/class information, and roles.                                                                                    |
| `dkt.features()`                                                 | Named feature flags and settings, with additional native flags in `source`.                                                                    |
| `dkt.workspaces({ limit, includeArchived, includeCalculated }?)` | Current workspaces; archived/calculated workspaces are optional.                                                                               |
| `dkt.assignments({ kind, subject, limit }?)`                     | Parsed assignments, newest first. `kind` is `homework` by default, `classwork`, or `all`. `subject` matches a subject name case-insensitively. |
| `dkt.homework({ limit }?)`                                       | Homework assignments.                                                                                                                          |
| `dkt.classwork({ limit }?)`                                      | Classwork assignments.                                                                                                                         |
| `dkt.assignment(id, kind?)`                                      | One detailed assignment; `kind` defaults to `homework`.                                                                                        |
| `dkt.languageAssignments({ limit }?)`                            | Language tasks.                                                                                                                                |
| `dkt.elearning({ limit }?)`                                      | E-learning tasks.                                                                                                                              |
| `dkt.todos({ kind }?)`                                           | Task reminders. Optional `kind`: `homework`, `classwork`, `language`, or `elearning`; omitted means all four.                                  |
| `dkt.consultations(workspace?)`                                  | Consultations for a workspace returned by `workspaces()`, or for all current workspaces when omitted.                                          |

Assignments include descriptions, subjects, teachers, groups, deadlines, completion/submission status, evaluation, lesson details, and attachment/submission policies.

### Materials and files

| Method                                                    | Returns                                                                                                            |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `dkt.materials({ scope, search, limit }?)`                | Material records; scope defaults to `institution`, with `global` and `personal` also supported. Default limit: 50. |
| `dkt.materials.list({ scope, search, page }?)`            | One page using backend field names, including material rows and pagination metadata. Page defaults to 1.           |
| `dkt.assignmentFiles(assignmentId, kind?)`                | Assignment attachment metadata; kind defaults to `homework`.                                                       |
| `dkt.downloadAssignmentFile(assignmentId, fileId, kind?)` | Assignment attachment file result.                                                                                 |
| `dkt.downloadMaterial(materialId, fileId, scope?)`        | Material file result; scope defaults to `institution`.                                                             |

Materials include descriptions, author, topic, categories, grade levels, URLs, licensing, and file metadata. The normal `materials()` call follows pages internally.

### Boards and messages

| Method                                                  | Returns                                                     |
| ------------------------------------------------------- | ----------------------------------------------------------- |
| `dkt.teachers()`                                        | Teachers, taught subjects, avatar metadata, and board IDs.  |
| `dkt.board(teacherId)`                                  | Teacher-board metadata.                                     |
| `dkt.conversations({ limit }?)`                         | Existing private-conversation summaries.                    |
| `dkt.notifications()`                                   | Board notification records with unread messages and counts. |
| `dkt.newsfeed({ teacherId, limit, before }?)`           | Teacher-board history, optionally restricted to a teacher.  |
| `dkt.conversationMessages(boardId, { limit, before }?)` | Existing private-conversation history.                      |
| `dkt.workspaceMessages(boardId, { limit, before }?)`    | Existing workspace-board history.                           |

History methods default to 50 records. `before` is a timestamp cursor and defaults to the current time. The wrapper follows history pages; these methods do not send messages or create conversations.

## e-ügyintézés

```js
const inbox = await client.eugyintezes.messages({ limit: 10 });
const unread = await client.eugyintezes.messages({ unreadOnly: true });
const sent = await client.eugyintezes.messages({ folder: 'sent' });

if (inbox[0]) {
  const message = await client.eugyintezes.message(inbox[0].id);
  console.log(message.body, message.attachments);
}
```

| Method                                                 | Returns                                                                                                                     |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `eugyintezes.me()`                                     | Identity, roles, and native claims.                                                                                         |
| `eugyintezes.capabilities()`                           | Modules and permissions.                                                                                                    |
| `eugyintezes.institution()`                            | Institution details.                                                                                                        |
| `eugyintezes.settings()`                               | Existing message-notification preferences.                                                                                  |
| `eugyintezes.messages({ folder, unreadOnly, limit }?)` | Summaries, newest first. Folder defaults to `inbox`; `sent` and `trash` are also supported.                                 |
| `eugyintezes.message(id)`                              | Message body, sender, recipients, status, deletion/hidden-recipient flags, and attachments. Pass the summary record's `id`. |
| `eugyintezes.unreadCount()`                            | Unread-message count.                                                                                                       |
| `eugyintezes.attachment(id)`                           | An attachment file result; pass an ID from `message.attachments`.                                                           |
| `eugyintezes.dataRequests({ includeClosed, limit }?)`  | Questionnaires and deadlines. Closed items are excluded by default.                                                         |
| `eugyintezes.dataRequest(id)`                          | Questionnaire definition and saved responses as parsed JSON, with respondent metadata.                                      |
| `eugyintezes.requests({ includeClosed, limit }?)`      | Administrative-request summaries, if permitted. Closed items are excluded by default.                                       |
| `eugyintezes.request(id)`                              | Administrative-request summary details, if permitted.                                                                       |
| `eugyintezes.fees({ schoolYear, limit }?)`             | Existing fee records, if permitted.                                                                                         |
| `eugyintezes.notices()`                                | System notices.                                                                                                             |

Message reads do not call the endpoint that marks a message as read. Saved questionnaire responses can be read; this package does not submit answers.

## Results and dates

Normal calls return useful objects or arrays with English field names. HTML is parsed into text, including nested content and JSON-encoded questionnaire content. The public API does not expose page-inspection helpers or HTML snapshots.

Most normalized records include `source`, which preserves additional backend fields using their native names while converting HTML to text. Native date formats may remain in `source`; normalized date fields follow the rules below.

- Calendar dates use `YYYY-MM-DD` and the school calendar in `Europe/Budapest`.
- Timestamps use ISO strings. Microsoft-style timestamps and timestamps with an explicit offset become UTC instants.
- Timestamps supplied without an offset retain the server-local time; the wrapper does not assign them the caller's time zone.
- Missing or invalid normalized dates are `null`.

For example, a noticeboard timestamp of `/Date(1792360800000)/` becomes the calendar date `2026-10-19`.

## Pagination and advanced access

School grid-backed methods fetch all matching pages automatically. Pass a non-negative integer `limit` to stop after that many records:

```js
const latestLessons = await client.lessons({ limit: 10 });
const notes = await client.notes({ limit: 5 });
```

The default limits for `noticeboard()` and DKT history are 20 and 50 respectively; DKT material searches default to 50. Grades and ordinary school grid resources have no default record limit.

Grid-backed resources include homework, recorded lessons, absences, certificates, assessments, notes, community service, LEP/NEP programs, contacts, institution workplaces, and digital documents.

| Advanced method              | Result                                                                    |
| ---------------------------- | ------------------------------------------------------------------------- |
| `resource.list(options?)`    | One grid envelope, including `Data`, `Total`, and any aggregate metadata. |
| `resource.rows(options?)`    | Rows from one page.                                                       |
| `resource.all(options?)`     | Rows from the requested page onward, following pagination.                |
| `resource.iterate(options?)` | An async iterator over those rows.                                        |

`resource.path` holds its configured school endpoint path. These methods use backend field names with HTML values parsed into text. Primary callable resources return normalized records.

```js
const page = await client.homework.list({ page: 1, pageSize: 50 });

for await (const lesson of client.lessons.iterate({ pageSize: 50 })) {
  console.log(lesson);
}
```

Grid options are `page` (default 1), `pageSize` (default 100, allowed 1–1000), native `sort`, `filter`, `group`, `data`, and extra `query` parameters. Primary grid calls also accept `limit`.

For grade-summary grids, `grades.list(options?)` returns one envelope, `grades.rows(options?)` returns its rows, and `grades.entries(options?)` follows summary pages and parses their grades.

`grades.context(refresh?)` returns the resolved student context; `refresh` defaults to `false`. `grades.invalidate()` clears that cached context locally. Normal grade reads manage the context automatically.

`client.get(path, query?)` provides advanced access to school-origin `/api/.../Get...` JSON paths. It parses HTML values into text and rejects other origins or non-GET-style API paths. DKT and e-ügyintézés do not expose unrestricted request helpers.

## File downloads

All download methods return:

```ts
interface Download {
  bytes: Uint8Array;
  contentType: string;
  filename: string | null;
}
```

Writing files is explicit:

```js
import { writeFile } from 'node:fs/promises';

const documents = await client.documents.digital();
const document = documents.find((item) => item.downloadable);

if (document) {
  const file = await client.documents.downloadDigital(document.id);
  await writeFile(file.filename ?? 'document.pdf', file.bytes);
}
```

The wrapper reads file responses and handles suggested filenames; it does not save attachments automatically.

## Sessions

| Method               | Result                                                                                         |
| -------------------- | ---------------------------------------------------------------------------------------------- |
| `login(credentials)` | Authenticates and resolves to the client.                                                      |
| `isAuthenticated()`  | Checks whether the school session is authenticated.                                            |
| `saveSession(path)`  | Writes cookies and any cached DKT access token to a session file with mode `0600`.             |
| `loadSession(path)`  | Restores a saved session and resolves to the client.                                           |
| `clearSession()`     | Synchronously clears local cookies, tokens, and caches without logging out the remote account. |

```js
await client.saveSession('session.json');

const restored = createClient({ institute: 'your-school-subdomain' });
await restored.loadSession('session.json');
console.log(await restored.grades({ limit: 5 }));
```

Session persistence is optional. Session files contain authenticated session material; keep them private and outside version control. Passwords and TOTP secrets are not included. Older cookie-jar-only session files are supported.

DKT renews its service session when its token expires, and e-ügyintézés reconnects when necessary. When the underlying identity-provider session has expired, call `login()` again with credentials supplied by your application.

## Errors

Errors are standard `Error` objects with a `code`. Invalid caller options can also raise `TypeError` or `RangeError`.

| Code                   | Meaning                                                                            |
| ---------------------- | ---------------------------------------------------------------------------------- |
| `KRETA_ERROR`          | A wrapper or protocol error.                                                       |
| `AUTHENTICATION_ERROR` | Login or service authentication failed.                                            |
| `TWO_FACTOR_ERROR`     | Verification is required or the supplied TOTP/code is invalid.                     |
| `SESSION_EXPIRED`      | Renew login before retrying.                                                       |
| `API_ERROR`            | An upstream API, permission, or file-response error. Includes `status` and `path`. |
| `UNSUPPORTED_FEATURE`  | The requested feature or report is unavailable.                                    |

The exported guards are `isKretaError()`, `isApiError()`, and `isSessionExpiredError()`. `errorCodes` contains the supported codes.

```js
import { isApiError, isSessionExpiredError } from 'webkreta';

try {
  console.log(await client.eugyintezes.requests());
} catch (error) {
  if (isSessionExpiredError(error)) {
    console.log('Login must be renewed.');
  } else if (isApiError(error)) {
    console.log(error.status, error.path);
  } else {
    throw error;
  }
}
```

Error factory functions are also exported: `createKretaError(message)`, `createAuthenticationError(message)`, `createTwoFactorError(message)`, `createSessionExpiredError(message)`, `createUnsupportedFeatureError(message)`, and `createApiError(status, path, message?)`.

Permission and server failures are surfaced as errors rather than converted into empty arrays. API errors can also represent application errors returned with HTTP status 200. Error messages omit response bodies and credentials.

## TypeScript

Types are exported from the package root:

```ts
import { createClient, type GradeEntry, type KretaClient, type TimetableEntry } from 'webkreta';

const client: KretaClient = createClient({ institute: 'your-school-subdomain' });
const grades: GradeEntry[] = await client.grades();
const timetable: TimetableEntry[] = await client.timetable();
```

Methods infer their parameter and result types. Exported models include `GradesOptions`, `GradeSubjectSummary`, `HomeworkEntry`, `LessonEntry`, `NoteEntry`, `DktAssignment`, `DktWorkspace`, `DktMaterial`, `MessageSummary`, `Message`, `DataRequestSummary`, `CaseSummary`, and `Download`.

Methods can be destructured without losing their client context:

```js
const { grades } = client;
console.log(await grades({ limit: 5 }));
```

## Scope and availability

This package implements the documented student read operations. Access and data availability depend on the institution, account role, school year, and enabled modules. An empty dataset does not establish that all populated response variants are supported. Digital documents, report downloads, administrative requests, and fees may be unavailable to an account.

The package does not send messages, mark messages read, submit assignments or questionnaires, create administrative requests, change settings or consent, enroll in courses, or make payments. Authentication and some read-only searches/views use POST because that is how the upstream services expose them.

Teacher timetables, lookups and class groups are supported through `client.teacher`. Guardian, administrator, and other undocumented KRÉTA workflows are outside the documented scope.
