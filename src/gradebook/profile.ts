import type { Transport } from '../types/index.js';
import { endpoints } from './endpoints.js';
import { createGridResource } from './grid.js';
import { normalizeContact, normalizeProfile } from './profile.mapper.js';
import { viewFields } from './views.js';

export function createProfile(http: Transport) {
  const contacts = createGridResource(http, endpoints.contacts, {}, normalizeContact);

  async function student() {
    const html = await http.text(endpoints.profile, {
      form: new URLSearchParams(),
    });
    const fields = viewFields(html);

    return normalizeProfile(fields);
  }
  return Object.assign(student, { contacts, student });
}
