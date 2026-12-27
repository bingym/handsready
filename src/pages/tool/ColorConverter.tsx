import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { CopyButton, ErrorText } from '@/components/ui/ToolFields';
import { colorInfo, contrast } from '@/lib/color';

function ColorInput({
  name,
  value,
  onChange,
  hex,
}: {
  name: string;
  value: string;
  onChange: (v: string) => void;
  hex?: string;
}) {
  return (
    <div className="min-w-0 flex-1 space-y-2">
      <label htmlFor={name} className="text-sm font-medium">
        {name}
      </label>
      <div className="flex gap-2">
        <input
          type="color"
          aria-label={name + ' picker'}
          className="size-10 shrink-0 cursor-pointer rounded-md border bg-white p-1"
          value={hex ?? '#000000'}
          onChange={(e) => onChange(e.target.value)}
        />
        <Input
          id={name}
          value={value}
          spellCheck={false}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 font-mono"
        />
      </div>
    </div>
  );
}

export function ColorConverter() {
  const [fg, setFg] = useState('#1d4ed8');
  const [bg, setBg] = useState('#ffffff');
  const front = colorInfo(fg),
    back = colorInfo(bg);
  const ratio = front && back ? contrast(front.color, back.color) : undefined;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">Color Converter</h1>
      <p className="text-sm text-slate-600">
        Enter HEX, RGB, HSL, OKLCH or a CSS color name. Conversions use sRGB. Transparent backgrounds are
        shown over white.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <ColorInput name="Foreground" value={fg} onChange={setFg} hex={front?.hex} />
        <Button
          className="flex h-10 items-center justify-center gap-2"
          onClick={() => {
            setFg(bg);
            setBg(fg);
          }}
        >
          <ArrowLeftRight size={16} />
          Swap
        </Button>
        <ColorInput name="Background" value={bg} onChange={setBg} hex={back?.hex} />
      </div>
      {(!front || !back) && (
        <ErrorText message={'Enter a valid ' + (!front ? 'foreground' : 'background') + ' color.'} />
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        {front && (
          <section className="min-w-0 divide-y rounded-xl border bg-white px-5">
            <h2 className="py-4 font-semibold">Foreground values</h2>
            {Object.entries(front.values).map(([name, value]) => (
              <div key={name} className="flex items-center gap-3 py-4 text-sm">
                <span className="w-14 shrink-0 text-xs text-slate-500">{name}</span>
                <code className="min-w-0 flex-1 break-all">{value}</code>
                <CopyButton value={value} />
              </div>
            ))}
          </section>
        )}
        {front && back && ratio !== undefined && (
          <section className="overflow-hidden rounded-xl border bg-white">
            <div
              className="border-b p-6"
              style={{ backgroundColor: back.values.RGB, color: front.values.RGB }}
            >
              <div className="mb-3 text-5xl font-bold tracking-tight">Aa 123</div>
              <p>The quick brown fox jumps over the lazy dog.</p>
            </div>
            <div className="space-y-3 p-5">
              <h2 className="flex items-center justify-between font-semibold">
                WCAG contrast<span className="font-mono text-xl">{ratio.toFixed(2)} : 1</span>
              </h2>
              {['Normal text · AA', 'Large text · AA', 'Normal text · AAA', 'Large text · AAA'].map(
                (name, i) => {
                  const threshold = [4.5, 3, 7, 4.5][i];
                  const ok = ratio >= threshold;
                  return (
                    <div key={name} className="flex justify-between text-sm">
                      <span>
                        {name} ({threshold}:1)
                      </span>
                      <strong className={ok ? 'text-green-700' : 'text-red-700'}>
                        {ok ? 'Pass' : 'Fail'}
                      </strong>
                    </div>
                  );
                },
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
