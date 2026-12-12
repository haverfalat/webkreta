import { createApiError } from '../../errors.js';
import type { Note, NoteEntry, Transport } from '../../types/index.js';
import { endpoints } from '../endpoints.js';
import { createGridResource } from '../grid.js';
import { normalizeNote } from './notes.mapper.js';

export function createNotes(http: Transport) {
  const notes = createGridResource<Note, NoteEntry>(http, endpoints.notes, {}, normalizeNote);
  async function detail(noteId: string | number) {
    const note = (await notes()).find((row) => String(row.id) === String(noteId));
    if (!note) throw createApiError(404, '/notes', 'Note not found');
    return note;
  }
  return Object.assign(notes, { detail });
}
