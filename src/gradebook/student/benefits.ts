import type { Transport } from '../../types/index.js';
import { parseBenefits } from '../benefits.mapper.js';
import { endpoints } from '../endpoints.js';

export function createBenefits(http: Transport) {
  async function information(type = 'szakkepzesi_juttatas') {
    const path = endpoints.benefits;
    return parseBenefits(
      await http.text(path, { form: new URLSearchParams({ juttatasTipus: type }) }),
      type,
    );
  }
  async function view(type: 'vocational' | 'careerStart' | 'apaczai' | 'cadet') {
    const path = endpoints.benefitViews[type];
    return parseBenefits(await http.text(path, { form: new URLSearchParams() }), type);
  }
  return Object.assign(information, { information, view });
}
