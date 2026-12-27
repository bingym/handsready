export function readInteger(raw: string, base: number) {
  if (!Number.isInteger(base) || base < 2 || base > 36) throw new Error('Invalid base');
  const text = raw.trim().toLowerCase();
  const sign = text.startsWith('-') ? -1n : 1n;
  let digits = text.replace(/^[-+]/, '');
  const prefix = ({ 2: '0b', 8: '0o', 16: '0x' } as Record<number, string>)[base];
  if (prefix && digits.startsWith(prefix)) digits = digits.slice(2);
  if (!/^[a-z0-9]+$/.test(digits)) throw new Error('Enter an integer');
  let value = 0n;
  for (const char of digits) {
    const digit = parseInt(char, 36);
    if (digit >= base) throw new Error('Invalid digit');
    value = value * BigInt(base) + BigInt(digit);
  }
  return value * sign;
}
