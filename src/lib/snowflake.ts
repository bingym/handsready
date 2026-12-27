export const presets = {
  Twitter: { epoch: '1288834974657', time: '41', region: '5', worker: '5', sequence: '12' },
  Discord: { epoch: '1420070400000', time: '42', region: '5', worker: '5', sequence: '12' },
};
export type Layout = typeof presets.Twitter;
export function decodeSnowflake(input: string, layout: Layout) {
  const raw = input.trim();
  if (!/^\d{1,20}$/.test(raw)) throw new Error('Enter an unsigned decimal ID (up to 20 digits).');
  if (!/^-?\d{1,16}$/.test(layout.epoch)) throw new Error('Enter the epoch in Unix milliseconds.');
  const widths = [layout.time, layout.region, layout.worker, layout.sequence];
  if (widths.some((value) => !/^\d{1,2}$/.test(value)) || !Number(layout.time))
    throw new Error('Use non-negative whole bit widths with at least one timestamp bit.');
  const bits = widths.reduce((sum, n) => sum + Number(n), 0);
  if (bits > 64) throw new Error('The total width cannot exceed 64 bits.');
  const id = BigInt(raw);
  if (id >= 1n << BigInt(bits)) throw new Error('The ID does not fit this layout.');
  const binary = id.toString(2).padStart(bits, '0');
  let offset = 0;
  const parts = widths.map((value) => {
    const width = Number(value);
    const rawBits = binary.slice(offset, offset + width);
    offset += width;
    return { width, rawBits, number: rawBits ? BigInt('0b' + rawBits).toString() : '0' };
  });
  const ms = BigInt(layout.epoch) + BigInt(parts[0].number);
  const date = new Date(Number(ms));
  if (!Number.isFinite(date.getTime()))
    throw new Error('Decoded date is outside the supported range. Check the layout and epoch.');
  return {
    parts,
    binary,
    ms: ms.toString(),
    utc: date.toISOString(),
    local: date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'long' }),
    beijing: date.toLocaleString('en-GB', {
      dateStyle: 'medium',
      timeStyle: 'long',
      timeZone: 'Asia/Shanghai',
    }),
  };
}
