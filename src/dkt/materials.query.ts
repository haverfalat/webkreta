import type { DktMaterialsOptions, DktRequest } from '../types/index.js';
import { record } from '../utils/records.js';
import { endpoints } from './endpoints.js';

export async function materialPage(
  request: DktRequest,
  options: DktMaterialsOptions & { page?: number } = {},
) {
  const scope = options.scope ?? 'institution';
  const page = options.page ?? 1;
  if (!Number.isSafeInteger(page) || page < 1)
    throw new TypeError('page must be a positive integer');
  if (!['institution', 'global', 'personal'].includes(scope))
    throw new TypeError('scope must be institution, global, or personal');
  const global = scope === 'global';
  const path = global ? endpoints.globalMaterials : endpoints.materials;
  const payload = global
    ? {
        kretaEvfolyamok: null,
        tantargyKategoriak: null,
        tipusok: null,
        jellemzok: null,
        sniTipusok: null,
        cim: options.search ?? null,
        tema: null,
        temakor: null,
        szerzo: null,
        kiadoiKod: null,
        keszitesEv: null,
        nehezsegiSzintMinId: null,
        nehezsegiSzintMaxId: null,
        feldolgozasIdejePercMin: null,
        feldolgozasIdejePercMax: null,
        nemzetisegiTananyagok: false,
        csakFajllalRendelkezok: true,
        laponkentiElemekSzama: 50,
        rendezesMezok: [],
        boritokepekLetoltese: false,
      }
    : {
        cim: options.search ?? null,
        linkNev: null,
        leiras: null,
        tipusId: null,
        sajatTananyagTar: scope === 'personal',
        intezmenyiTananyagTar: scope === 'institution',
        tartalomMentes: true,
        tanevMentes: true,
        laponkentiElemekSzama: 50,
        oldalszam: page,
        rendezesMezok: [{ mezoNev: 'LetrehozasIdeje', novekvoSorrend: false }],
        alkalmazottId: null,
        csoportId: null,
        kretaEvfolyamId: null,
        egyebJellemzoId: null,
        osztalyId: null,
        sniTipusId: null,
        tantargyId: null,
        tantargyKategoriaId: null,
        szerzo: null,
        kapcsolatTipusId: null,
        munkaterhezKapcsolodo: false,
        fajlKapcsolatId: null,
        tananyagId: null,
        feltoltoTipusId: null,
        isForrasKapcsolat: scope === 'institution' ? true : null,
      };
  return record(await request(path, { oldalszam: page }, payload));
}
