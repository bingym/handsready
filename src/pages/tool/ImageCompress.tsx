import { useEffect, useRef, useState } from 'react';
import { ImageIcon, Upload } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modes, ErrorText } from '@/components/ui/ToolFields';
import { download } from '@/lib/download';
import { toast } from '@/lib/toast';
import { formats, encodeImage, outputName } from '@/lib/images';

type Result = { blob?: Blob; error?: string };
type Item = { file: File; result?: Result };
const modes = ['By quality', 'By target size'] as const;
function size(n: number) {
  return n < 1024 ? n + ' B' : (n / 1024).toFixed(1) + ' KB';
}

function Preview({ blob, title }: { blob: Blob; title: string }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(blob);
    if (ref.current) ref.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return (
    <figure className="min-w-0 space-y-2">
      <figcaption className="text-sm font-medium">
        {title} · {size(blob.size)}
      </figcaption>
      <img className="h-64 w-full rounded-xl border bg-white object-contain" alt={title} ref={ref} />
    </figure>
  );
}

export function ImageCompress() {
  const [items, setItems] = useState<Item[]>([]);
  const [mode, setMode] = useState<(typeof modes)[number]>('By quality');
  const [format, setFormat] = useState('');
  const [width, setWidth] = useState('1920');
  const [height, setHeight] = useState('1080');
  const [quality, setQuality] = useState(80);
  const [target, setTarget] = useState('500');
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [packing, setPacking] = useState(false);
  const [selected, setSelected] = useState(0);
  const [lastOptions, setLastOptions] = useState('');
  const picker = useRef<HTMLInputElement>(null);
  const current = useRef<AbortController | null>(null);
  useEffect(() => () => current.current?.abort(), []);
  const targetKB = mode === 'By target size' ? Number(target) : 0;
  const options = { format, width: Number(width), height: Number(height), targetKB, quality };
  const valid =
    [options.width, options.height].every((n) => Number.isInteger(n) && n > 0 && n <= 32768) &&
    (mode === 'By quality' || (targetKB > 0 && Number.isFinite(targetKB)));
  const done = items.filter((item) => item.result?.blob);
  const changed = Boolean(items.length) && lastOptions !== JSON.stringify(options);

  async function process(files: File[]) {
    if (!valid || !files.length) return;
    current.current?.abort();
    const controller = new AbortController();
    current.current = controller;
    const list: Item[] = files.map((file) => ({ file }));
    setLastOptions(JSON.stringify(options));
    setBusy(true);
    setSelected(0);
    setItems([...list]);
    for (const [index, file] of files.entries()) {
      let result: Result;
      try {
        const blob = await encodeImage(file, options, controller.signal);
        result = { blob };
      } catch (e) {
        result = { error: e instanceof Error ? e.message : 'Could not decode image' };
      }
      if (controller.signal.aborted) return;
      list[index] = { file, result };
      setItems([...list]);
    }
    setBusy(false);
  }
  async function saveZip() {
    setPacking(true);
    const job = current.current;
    try {
      const { zip } = await import('fflate');
      const entries: Record<string, Uint8Array> = {};
      for (const [index, { file, result }] of done.entries()) {
        if (job?.signal.aborted) return;
        const blob = result!.blob!;
        const name = outputName(file.name, blob.type).replace(/[\\/]/g, '_');
        entries[index + 1 + '-' + name] = new Uint8Array(await blob.arrayBuffer());
      }
      const archive = await new Promise<Uint8Array>((resolve, reject) =>
        zip(entries, { level: 0 }, (err, data) => (err ? reject(err) : resolve(data))),
      );
      if (!job?.signal.aborted)
        download(new Blob([new Uint8Array(archive)], { type: 'application/zip' }), 'images.zip');
    } catch {
      toast.error('Could not create ZIP. Try downloading individual files.');
    } finally {
      setPacking(false);
    }
  }
  function stop() {
    current.current?.abort();
    setItems([]);
    setBusy(false);
    setSelected(0);
  }
  const active = items[selected];
  const hasPng = format === 'image/png' || (!format && items.some((i) => i.file.type === 'image/png'));
  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="space-y-4 rounded-xl border bg-white p-4 text-sm">
        <Modes names={modes} value={mode} onChange={setMode} />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <label className="col-span-2 min-[420px]:col-span-1">
            Output format
            <select
              className="mt-2 block h-10 w-full rounded-md border bg-white px-3"
              value={format}
              onChange={(e) => setFormat(e.target.value)}
            >
              {Object.entries(formats).map(([name, mime]) => (
                <option key={name} value={mime}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          {mode === 'By quality' ? (
            <label className="col-span-2 min-[420px]:col-span-1">
              Quality · {quality}%
              <input
                className="mt-2 block h-10 w-full accent-slate-800"
                type="range"
                min="1"
                max="100"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
              />
            </label>
          ) : (
            <label className="col-span-2 min-[420px]:col-span-1">
              Target size (KB)
              <Input
                type="number"
                className="mt-2"
                min="1"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
              />
            </label>
          )}
          <label>
            Max width (px)
            <Input
              type="number"
              className="mt-2"
              min="1"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
            />
          </label>
          <label>
            Max height (px)
            <Input
              type="number"
              className="mt-2"
              min="1"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
            />
          </label>
        </div>
        <p className="text-slate-500">
          Images keep their proportions. JPEG uses a white background. Other source formats default to PNG.
          Animated images export a single frame.
        </p>
        {hasPng && (
          <p className="text-amber-800">
            PNG is lossless. Quality and target size apply to JPEG and WebP only.
          </p>
        )}
        {!valid && <ErrorText message="Enter dimensions from 1 to 32768 and a positive target size." />}
      </div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          if (valid && !packing && !busy) process(Array.from(e.dataTransfer.files));
        }}
        className={
          'relative flex flex-wrap items-center justify-center gap-3 rounded-xl border-2 border-dashed bg-white p-5 text-sm text-slate-600 ' +
          (drag ? 'border-slate-700' : '')
        }
      >
        <input
          type="file"
          hidden
          multiple
          ref={picker}
          accept="image/*"
          onChange={(e) => {
            process(Array.from(e.target.files ?? []));
            e.target.value = '';
          }}
        />
        <ImageIcon className="size-5" />
        Drop one or more images here
        <Button disabled={!valid || packing || busy} onClick={() => picker.current?.click()}>
          <Upload className="mr-2 inline size-4" />
          Choose images
        </Button>
        {drag && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center bg-slate-100">
            Drop images here
          </div>
        )}
      </div>
      {items.length > 0 && (
        <>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="mr-auto" role="status">
              {busy
                ? 'Processing ' + (items.filter((i) => i.result).length + 1) + ' of ' + items.length
                : done.length + ' of ' + items.length + ' ready'}
            </span>
            {done.length > 1 && (
              <Button disabled={busy || packing} onClick={saveZip}>
                {packing ? 'Packing…' : 'Download ZIP'}
              </Button>
            )}
            <Button
              variant="primary"
              disabled={!valid || busy || packing}
              onClick={() => process(items.map((i) => i.file))}
            >
              Recompress
            </Button>
            <Button disabled={packing} onClick={stop}>
              {busy ? 'Cancel' : 'Clear'}
            </Button>
          </div>
          {changed && (
            <p className="text-sm text-amber-800">
              Settings changed. Recompress to apply them to the downloads.
            </p>
          )}
          <div className="divide-y rounded-lg border bg-white px-4">
            {items.map(({ file, result }, index) => {
              const blob = result?.blob;
              return (
                <div key={index} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                  <button
                    className={
                      'min-w-32 flex-1 text-left break-all hover:underline ' +
                      (index === selected ? 'font-semibold' : '')
                    }
                    aria-pressed={selected === index}
                    onClick={() => setSelected(index)}
                  >
                    {file.name}
                  </button>
                  {blob ? (
                    <>
                      <span>
                        {size(file.size)} → {size(blob.size)} (
                        {file.size ? Math.round((blob.size / file.size - 1) * 100) : 0}%)
                      </span>
                      {!changed && targetKB > 0 && blob.size > targetKB * 1024 && (
                        <span className="text-amber-800">Above target</span>
                      )}
                      <Button
                        onClick={() => download(blob, 'compressed-' + outputName(file.name, blob.type))}
                      >
                        Download {blob.type.slice(6).toUpperCase()}
                      </Button>
                    </>
                  ) : result?.error ? (
                    <ErrorText message={result.error} />
                  ) : (
                    <span>Pending</span>
                  )}
                </div>
              );
            })}
          </div>
          {active && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Preview blob={active.file} title="Original" />
              {active.result?.blob && <Preview blob={active.result.blob} title="Output" />}
            </div>
          )}
        </>
      )}
    </div>
  );
}
