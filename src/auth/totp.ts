import { Secret, TOTP } from 'otpauth';

export function generateTotp(
  secret: string,
  timestamp = Date.now(),
  digits = 6,
  period = 30,
): string {
  if (
    !Number.isFinite(timestamp) ||
    timestamp < 0 ||
    !Number.isInteger(digits) ||
    digits < 6 ||
    digits > 8 ||
    !Number.isInteger(period) ||
    period < 1
  )
    throw new TypeError('Invalid TOTP parameters');
  const normalized = secret.replace(/\s/g, '').replace(/=+$/, '').toUpperCase();
  if (!/^[A-Z2-7]+$/.test(normalized)) throw new TypeError('TOTP secret must be Base32');
  return TOTP.generate({
    secret: Secret.fromBase32(normalized),
    algorithm: 'SHA1',
    digits,
    period,
    timestamp,
  });
}
