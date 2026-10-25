import { createAuthenticationError, createTwoFactorError } from '../errors.js';
import type { Credentials, Transport } from '../types/index.js';
import { parseForm } from './forms.js';
import { generateTotp } from './totp.js';

export async function login(transport: Transport, credentials: Credentials): Promise<void> {
  if (!credentials.username || !credentials.password)
    throw createAuthenticationError('Username and password are required');
  const initial = await transport.request('/');
  let url = initial.url;
  let html = await initial.response.text();
  if (!/\/account\/login/i.test(url.pathname)) {
    if (
      (await transport.jar.getCookies(transport.base)).some((c) =>
        c.key.toLowerCase().startsWith('kreta.application'),
      )
    )
      return;
    throw createAuthenticationError('School did not redirect to the expected identity provider');
  }
  const form = parseForm(html, 'UserName');
  if (!form.fields.has('__RequestVerificationToken'))
    throw createAuthenticationError('Login anti-forgery token missing');
  form.fields.set('UserName', credentials.username);
  form.fields.set('Password', credentials.password);
  let result = await transport.request(new URL(form.action || url.href, url).href, {
    form: form.fields,
    redirects: false,
    headers: { Origin: url.origin },
  });
  if (![302, 303].includes(result.response.status))
    throw createAuthenticationError('Credentials rejected or login flow changed');
  let location = result.response.headers.get('location');
  if (!location) throw createAuthenticationError('Login redirect missing');
  await result.response.body?.cancel();
  result = await transport.request(new URL(location, result.url).href);
  url = result.url;
  html = await result.response.text();
  if (/loginwithtwofactor/i.test(url.pathname)) {
    const otpForm = parseForm(html, 'VerificationType');
    if ((otpForm.fields.get('VerificationType') ?? 'Totp') !== 'Totp')
      throw createTwoFactorError('Only TOTP two-factor authentication is supported');
    const code = credentials.totpSecret
      ? generateTotp(credentials.totpSecret)
      : typeof credentials.otp === 'function'
        ? await credentials.otp()
        : credentials.otp;
    if (!code || !/^\d{6}$/.test(code))
      throw createTwoFactorError('A TOTP secret or six-digit OTP is required');
    otpForm.fields.delete('VerificationValue');
    for (const digit of code) otpForm.fields.append('VerificationValue', digit);
    otpForm.fields.set('RememberLogin', String(credentials.rememberLogin ?? false));
    otpForm.fields.set('TrustDevice', String(credentials.trustDevice ?? false));
    if (!credentials.trustDevice) otpForm.fields.append('TrustDevice', 'false');
    result = await transport.request(new URL(otpForm.action || url.href, url).href, {
      form: otpForm.fields,
      redirects: false,
      headers: { Origin: url.origin },
    });
    if (![302, 303].includes(result.response.status))
      throw createTwoFactorError('TOTP was rejected');
    location = result.response.headers.get('location');
    if (!location) throw createTwoFactorError('Two-factor redirect missing');
    await result.response.body?.cancel();
    result = await transport.request(new URL(location, result.url).href);
    url = result.url;
    html = await result.response.text();
  }
  const callback = parseForm(html, 'code');
  const target = new URL(callback.action, url);
  if (target.origin !== transport.base)
    throw createAuthenticationError('Unexpected identity-provider callback origin');
  const exchange = await transport.request(target.href, {
    form: callback.fields,
    headers: { Origin: url.origin },
  });
  if (!exchange.response.ok) throw createAuthenticationError('Session exchange failed');
  await exchange.response.body?.cancel();
  const cookies = await transport.jar.getCookies(transport.base);
  if (!cookies.some((c) => c.key.toLowerCase().startsWith('kreta.application')))
    throw createAuthenticationError('School session cookie missing after login');
}
