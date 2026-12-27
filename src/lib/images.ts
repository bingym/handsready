export const formats = { 'Keep format': '', JPEG: 'image/jpeg', PNG: 'image/png', WebP: 'image/webp' };
export type ImageOptions = {
  format: string;
  quality: number;
  targetKB: number;
  width: number;
  height: number;
};

export function fitImage(w: number, h: number, maxW: number, maxH: number) {
  const scale = Math.min(1, maxW / w, maxH / h);
  return { width: Math.max(1, Math.round(w * scale)), height: Math.max(1, Math.round(h * scale)) };
}

export function outputName(name: string, type: string) {
  return name.replace(/\.[^.]+$/, '') + '.' + (type === 'image/jpeg' ? 'jpg' : type.slice(6));
}

export async function encodeImage(file: File, options: ImageOptions, signal?: AbortSignal) {
  const { format, width, height, quality, targetKB } = options;
  const type =
    format || (['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ? file.type : 'image/png');
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  try {
    signal?.throwIfAborted();
    Object.assign(canvas, fitImage(bitmap.width, bitmap.height, width, height));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Cannot create canvas');
    if (type === 'image/jpeg') {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  } finally {
    bitmap.close();
  }
  function encode(q: number) {
    signal?.throwIfAborted();
    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.type !== type)
            reject(new Error('Cannot export ' + type + ' in this browser. Try PNG or JPEG.'));
          else resolve(blob);
        },
        type,
        q / 100,
      );
    });
  }
  try {
    if (!targetKB || type === 'image/png') return await encode(quality);
    const limit = targetKB * 1024;
    let low = 1,
      high = 100;
    let best = await encode(0);
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const blob = await encode(mid);
      if (blob.size <= limit) {
        best = blob;
        low = mid + 1;
      } else {
        if (blob.size < best.size) best = blob;
        high = mid - 1;
      }
    }
    return best;
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}
