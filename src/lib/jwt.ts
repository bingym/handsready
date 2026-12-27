import { parse, stringify } from 'lossless-json';

function decodePart(part: string) {
  const bytes = Uint8Array.from(atob(part.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const value = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  const data = JSON.parse(value);
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error();
  return { data, text: stringify(parse(value), null, 2)! };
}

export function inspectJwt(input: string) {
  const parts = input
    .trim()
    .replace(/^Bearer\s+/i, '')
    .split('.');
  if (parts.length !== 3 || parts.some((p) => !/^[\w-]*$/.test(p)))
    throw new Error('Expected three Base64URL parts');
  const header = decodePart(parts[0]);
  const payload = decodePart(parts[1]);
  const times = (['iat', 'nbf', 'exp'] as const).flatMap((key) => {
    const seconds = payload.data[key];
    if (seconds === undefined) return [];
    const date = new Date(typeof seconds === 'number' ? seconds * 1000 : NaN);
    return [{ key, date }];
  });
  return { header: header.text, payload: payload.text, signature: parts[2], times };
}
