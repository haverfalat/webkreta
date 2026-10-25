export const identityOrigin = 'https://idp.e-kreta.hu';
export const dktOrigin = 'https://dkttanulo.e-kreta.hu';
export const eugyOrigin = 'https://eugyintezes.e-kreta.hu';

export const serviceOrigins = [
  dktOrigin,
  'https://kretadktapi-kk.e-kreta.hu',
  'https://kretadktapi-sz.e-kreta.hu',
  'https://kretadktapi.e-kreta.hu',
  eugyOrigin,
  'https://files.e-kreta.hu',
] as const;
