import { isLosslessNumber, parse, stringify } from 'lossless-json';

export const rules = {
  credentials: 'Credentials',
  email: 'Email',
  phone: 'Phone',
  id: 'ID numbers',
  card: 'Card numbers',
  ip: 'IPv4',
  name: 'Names in fields',
};
export type Rule = keyof typeof rules;
export type MaskOptions = { mode: 'JSON' | 'Text'; enabled: Rule[]; fields: string; pattern: string };

const fieldRules: Record<Rule, string[]> = {
  credentials: [
    'password',
    'passwd',
    'pwd',
    'secret',
    'clientSecret',
    'accessToken',
    'refreshToken',
    'token',
    'authorization',
    'cookie',
    'set-cookie',
    'apiKey',
    'privateKey',
    '密码',
  ],
  email: ['email', 'emailAddress', '邮箱'],
  phone: ['phone', 'mobile', 'tel', 'telephone', 'phoneNumber', '手机号', '电话'],
  id: ['idCard', 'identityNumber', 'nationalId', 'ssn', '身份证', '身份证号'],
  card: ['cardNumber', 'creditCard', 'bankCard', '银行卡号'],
  ip: ['ip', 'ipAddress', 'clientIp', 'remoteAddr'],
  name: ['name', 'fullName', 'realName', '姓名'],
};
const replacement = '[REDACTED]';
const regexEscape = (s: string) => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
const normalize = (s: string) => s.toLowerCase().replace(/[-_ ]/g, '');

export function maskData(input: string, options: MaskOptions) {
  let count = 0;
  const selected = new Set(options.enabled);
  const names = [
    ...options.enabled.flatMap((key) => fieldRules[key]),
    ...options.fields
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  ];
  const keys = new Set(names.map(normalize));
  const custom = options.pattern ? new RegExp(options.pattern, 'gu') : undefined;
  const aliases = names.map((name) => regexEscape(name).replace(/([a-z])([A-Z])/g, '$1[-_ ]?$2')).join('|');
  const prefix = String.raw`((?:^|[^\p{L}\p{N}_])["']?(?:${aliases})["']?\s*[:=]\s*)`;
  // Names can span spaces. Stop at a delimiter or the next field.
  const words = selected.has('name')
    ? /((?:^|[^\p{L}\p{N}_])(?:name|full[-_ ]?name|real[-_ ]?name|姓名)[ \t]*[:=][ \t]*)(?!["'])[^,;&}\r\n]+?(?=[ \t]+[\p{L}\p{N}_.-]+[ \t]*[:=]|[,;&}\r\n]|$)/giu
    : undefined;
  const valuePattern = String.raw`("(?:\\.|[^"\\])*"|'[^']*'|(?:Bearer\s+|Basic\s+)?[^,;&\s}]+)`;
  const fields = names.length ? new RegExp(prefix + valuePattern, 'giu') : undefined;
  function redact() {
    count++;
    return replacement;
  }
  function clean(text: string) {
    let value = text;
    if (selected.has('credentials')) {
      value = value.replace(
        /(\b(?:Set-Cookie|Cookie|Authorization)[ \t]*:[ \t]*).+$/gim,
        (_, label) => label + redact(),
      );
      value = value.replace(/\bBearer\s+[\w.~+/-]+=*/gi, () => redact());
    }
    if (words) value = value.replace(words, (_, label) => label + redact());
    if (fields)
      value = value.replace(fields, (_, label, previous: string) => {
        if (previous === replacement) return label + previous;
        const quote = /^["']/.test(previous) ? previous[0] : '';
        return label + quote + redact() + quote;
      });
    if (selected.has('email')) value = value.replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, redact);
    if (selected.has('id'))
      value = value.replace(/(?<!\d)(?:\d{17}[\dXx]|\d{15}|\d{3}-\d{2}-\d{4})(?!\d)/g, redact);
    if (selected.has('card')) value = value.replace(/(?<!\d)(?:\d[ -]?){12,18}\d(?!\d)/g, redact);
    if (selected.has('phone'))
      value = value.replace(
        /(?<!\d)(?:(?:\+?86[ -]?)?1[3-9]\d{9}|\+?\d{1,3}[ -]?\(?\d{3}\)?[ -]\d{3}[ -]\d{4}|\d{3}-\d{3}-\d{4})(?!\d)/g,
        redact,
      );
    if (selected.has('ip'))
      value = value.replace(/\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g, redact);
    if (custom) value = value.replace(custom, (s) => (s ? redact() : ''));
    return value;
  }
  function mask(value: unknown): unknown {
    if (typeof value === 'string') return clean(value);
    if (isLosslessNumber(value)) {
      const safe = clean(value.value);
      return safe === value.value ? value : safe;
    }
    if (Array.isArray(value)) return value.map(mask);
    if (value !== null && typeof value === 'object')
      return Object.fromEntries(
        Object.entries(value).map(([key, child]) => [key, keys.has(normalize(key)) ? redact() : mask(child)]),
      );
    return value;
  }
  const output = options.mode === 'JSON' ? stringify(mask(parse(input)), null, 2)! : clean(input);
  return { count, output };
}
