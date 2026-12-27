import { converter, formatHex, formatHex8, formatHsl, formatRgb, wcagContrast, type Rgb } from 'culori';

const rgb = converter('rgb');
function clamp(x: number) {
  return Math.max(0, Math.min(1, x));
}
const round = (n: number) => Number(n.toFixed(4));

export function colorInfo(text: string) {
  const raw = rgb(text.trim());
  if (!raw || ![raw.r, raw.g, raw.b, raw.alpha ?? 1].every(Number.isFinite)) return;
  const color: Rgb = {
    mode: 'rgb',
    r: clamp(raw.r),
    g: clamp(raw.g),
    b: clamp(raw.b),
    alpha: clamp(raw.alpha ?? 1),
  };
  const { l, c, h } = converter('oklch')(color);
  const hsv = converter('hsv')(color);
  const opacity = color.alpha === 1 ? '' : ' / ' + round(color.alpha!);
  const hex = formatHex(color);
  return {
    color,
    hex,
    values: {
      HEX: color.alpha === 1 ? hex : formatHex8(color),
      RGB: formatRgb(color),
      HSL: formatHsl(color),
      HSV: round(hsv.h ?? 0) + '° ' + round(hsv.s * 100) + '% ' + round(hsv.v * 100) + '%' + opacity,
      OKLCH: 'oklch(' + round(l) + ' ' + round(c) + ' ' + round(h ?? 0) + opacity + ')',
    },
  };
}

function over(a: Rgb, b: Rgb): Rgb {
  const alpha = a.alpha ?? 1;
  const mix = (key: 'r' | 'g' | 'b') => a[key] * alpha + b[key] * (1 - alpha);
  return { mode: 'rgb', r: mix('r'), g: mix('g'), b: mix('b') };
}
export function contrast(fg: Rgb, bg: Rgb) {
  const background = over(bg, { mode: 'rgb', r: 1, g: 1, b: 1 });
  return wcagContrast(over(fg, background), background);
}
