import { useEffect, useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { Button } from './Button';

export function FileDrop({
  onFile,
  images = false,
  hint,
}: {
  hint?: string;
  onFile: (file: File) => void;
  images?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  useEffect(() => {
    if (!images) return;
    function paste(event: ClipboardEvent) {
      const file = event.clipboardData?.files[0];
      if (file?.type.startsWith('image/')) {
        event.preventDefault();
        onFile(file);
      }
    }
    window.addEventListener('paste', paste);
    return () => window.removeEventListener('paste', paste);
  }, [images, onFile]);
  return (
    <div
      className={
        'relative flex flex-col items-center gap-2 rounded-xl border-2 border-dashed p-4 sm:gap-3 sm:py-10 text-center text-sm text-slate-600 ' +
        (drag ? 'border-slate-600 bg-slate-100' : 'bg-white')
      }
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        const file = e.dataTransfer.files[0];
        if (file) onFile(file);
      }}
    >
      <input
        hidden
        type="file"
        ref={input}
        accept={images ? 'image/*' : undefined}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) onFile(file);
        }}
      />
      <Upload className="hidden size-6 sm:block" />
      {hint ??
        (images
          ? 'Drop a QR image or paste a screenshot'
          : 'Drop a file here to calculate its checksum locally')}
      <Button onClick={() => input.current?.click()}>{images ? 'Choose image' : 'Choose file'}</Button>
      {drag && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center rounded-xl bg-slate-100">Drop here</div>
      )}
    </div>
  );
}
