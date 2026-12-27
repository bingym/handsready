import { useRef, useState } from 'react';
import { FileDrop } from './ui/FileDrop';
import { ErrorText, Output } from './ui/ToolFields';

async function decode(file: File) {
  const { default: jsQR } = await import('jsqr');
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error();
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    return jsQR(data, width, height)?.data;
  } finally {
    bitmap.close();
  }
}

export function QrReader() {
  const latest = useRef(0);
  const [result, setResult] = useState({ text: '', error: '', busy: false });
  async function read(file: File) {
    const id = ++latest.current;
    setResult({ text: '', error: '', busy: true });
    try {
      const text = await decode(file);
      if (id === latest.current)
        setResult({
          text: text ?? '',
          error: text === undefined ? 'No QR code found. Try a clearer crop.' : '',
          busy: false,
        });
    } catch {
      if (id === latest.current)
        setResult({ text: '', error: 'Cannot read this image. Try a PNG or JPEG.', busy: false });
    }
  }
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-3">
        <FileDrop onFile={read} images />
        {result.busy && <p role="status">Reading image…</p>}
        <ErrorText message={result.error} />
      </div>
      <Output title="Decoded content" value={result.text} />
    </div>
  );
}
